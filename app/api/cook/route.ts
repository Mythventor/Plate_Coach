import { NextResponse } from "next/server";
import { CookRequestSchema, GeneratedRecipeSchema, type GeneratedRecipe } from "@/lib/schemas";
import { generateStructured, isMockMode } from "@/lib/ai";
import { cookSystemPrompt } from "@/lib/prompts";
import { recipeIssue, sanitizeRecipe } from "@/lib/guards";
import { MOCK_RECIPES, mockDelay } from "@/lib/mocks";
import { checkRateLimit, handleRouteError, jsonError, readJson } from "@/lib/apiHelpers";
import type { GuideSlug, ProfileForAI, Recipe } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function toRecipe(r: GeneratedRecipe, goal: GuideSlug): { recipe: Recipe; addNextTime: string[] } {
  const clean = sanitizeRecipe(r);
  const { addNextTime, ...rest } = clean;
  return {
    recipe: { ...rest, id: `coach-${Date.now().toString(36)}`, guides: [goal], diets: [...rest.diets] },
    addNextTime,
  };
}

function pickMock(ingredients: string[], profile: ProfileForAI) {
  const has = (w: string) => ingredients.some((i) => i.toLowerCase().includes(w));
  const order = has("egg") || has("tortilla") ? [0, 2, 1] : has("yogurt") || has("banana") ? [1, 2, 0] : [2, 0, 1];
  return order.map((i) => MOCK_RECIPES[i]).find((r) => !recipeIssue(r, profile));
}

export async function POST(req: Request) {
  const parsed = CookRequestSchema.safeParse(await readJson(req));
  if (!parsed.success) return jsonError(400, "Add at least one ingredient, then try again!", "bad_request");
  const { ingredients, goal, timeLimit, profile } = parsed.data;

  try {
    if (isMockMode()) {
      await mockDelay();
      const mock = pickMock(ingredients, profile);
      if (!mock) return jsonError(422, "Coach couldn't find a recipe that fits your food needs. Try other ingredients!", "no_fit");
      return NextResponse.json({ ...toRecipe(structuredClone(mock), goal), source: "mock" });
    }

    const limited = checkRateLimit(req);
    if (limited) return limited;

    const raw = await generateStructured({
      system: cookSystemPrompt(profile, goal, timeLimit),
      schema: GeneratedRecipeSchema,
      content: [{ type: "text", text: `Here's what I have: ${ingredients.join(", ")}. Make me a ${goal} recipe!` }],
      validate: (r) => recipeIssue(r, profile),
    });
    return NextResponse.json({ ...toRecipe(raw, goal), source: "ai" });
  } catch (err) {
    return handleRouteError("cook", err);
  }
}
