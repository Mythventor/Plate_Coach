import { NextResponse } from "next/server";
import { AnalyzeResultSchema, FeedbackRequestSchema } from "@/lib/schemas";
import { generateStructured, isMockMode } from "@/lib/ai";
import { feedbackSystemPrompt } from "@/lib/prompts";
import { analyzeIssue, sanitizeAnalyze } from "@/lib/guards";
import { buildLocalFeedback } from "@/lib/localCoach";
import { mockDelay } from "@/lib/mocks";
import { checkRateLimit, jsonError, readJson } from "@/lib/apiHelpers";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const parsed = FeedbackRequestSchema.safeParse(await readJson(req));
  if (!parsed.success) return jsonError(400, "Hmm, that food list didn't come through. Try again!", "bad_request");
  const { foods, mealType, profile } = parsed.data;

  if (foods.length === 0) {
    return NextResponse.json({ result: buildLocalFeedback([], mealType, profile), source: "local" });
  }

  if (isMockMode()) {
    await mockDelay();
    return NextResponse.json({ result: sanitizeAnalyze(buildLocalFeedback(foods, mealType, profile), mealType, profile), source: "mock" });
  }

  const limited = checkRateLimit(req);
  if (limited) return limited;

  const list = foods.map((f) => `- ${f.name}${f.category ? ` (${f.category})` : ""}`).join("\n");
  try {
    const raw = await generateStructured({
      system: feedbackSystemPrompt(profile, mealType),
      schema: AnalyzeResultSchema,
      content: [
        {
          type: "text",
          text: `There's no photo this time. I fixed the food list from my photo. Here is exactly what's on my ${mealType} plate:\n${list}\n\nUse exactly these foods (isFood is true). Estimate the plate from typical portions and give me feedback.`,
        },
      ],
      validate: (r) => analyzeIssue(r, profile),
    });
    return NextResponse.json({ result: sanitizeAnalyze(raw, mealType, profile), source: "ai" });
  } catch (err) {
    // Editing should never dead-end: fall back to the rule-based coach.
    console.error("[feedback]", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json({ result: sanitizeAnalyze(buildLocalFeedback(foods, mealType, profile), mealType, profile), source: "local" });
  }
}
