import { NextResponse } from "next/server";
import { AnalyzeRequestSchema, AnalyzeResultSchema } from "@/lib/schemas";
import { generateStructured, isMockMode } from "@/lib/ai";
import { feedbackSystemPrompt } from "@/lib/prompts";
import { analyzeIssue, sanitizeAnalyze } from "@/lib/guards";
import { mockDelay, nextMockAnalyze } from "@/lib/mocks";
import { checkRateLimit, handleRouteError, jsonError, readJson } from "@/lib/apiHelpers";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const parsed = AnalyzeRequestSchema.safeParse(await readJson(req));
  if (!parsed.success) return jsonError(400, "That photo didn't come through. Try again!", "bad_request");
  const { imageBase64, mediaType, mealType, profile } = parsed.data;

  // ~8MB decoded limit (client already resizes to 1024px).
  if (imageBase64.length > 11_000_000) return jsonError(413, "That photo is too big. Try a smaller one!", "too_large");

  try {
    if (isMockMode()) {
      await mockDelay();
      return NextResponse.json({ result: sanitizeAnalyze(nextMockAnalyze(), mealType, profile), source: "mock" });
    }

    const limited = checkRateLimit(req);
    if (limited) return limited;

    const raw = await generateStructured({
      system: feedbackSystemPrompt(profile, mealType),
      schema: AnalyzeResultSchema,
      content: [
        { type: "image", mediaType, base64: imageBase64 },
        { type: "text", text: `Here is my ${mealType} meal. How did I do?` },
      ],
      validate: (r) => analyzeIssue(r, profile),
    });
    // The image is not stored anywhere; it only lived in this request.
    return NextResponse.json({ result: sanitizeAnalyze(raw, mealType, profile), source: "ai" });
  } catch (err) {
    return handleRouteError("analyze", err);
  }
}
