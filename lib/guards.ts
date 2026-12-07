import type { AnalyzeResult, Tip, GeneratedRecipe } from "./schemas";
import type { GuideSlug, ProfileForAI } from "./types";
import { hasBannedLanguage, textConflict } from "./filters";
import { buildLocalFeedback, categorizeFood } from "./localCoach";
import { ALLERGENS, ALLERGEN_KEYWORDS, type AllergenKey } from "@/content/allergens";

const tipText = (t: Tip) => `${t.tip} ${t.why}`;

/** Why AI feedback is unsafe to show (used to trigger one retry), or null if fine. */
export function analyzeIssue(r: AnalyzeResult, profile: ProfileForAI): string | null {
  if (!r.isFood) return null;
  const all = [r.headline, ...r.working.map(tipText), ...r.levelUp.map(tipText)].join(" ");
  if (hasBannedLanguage(all)) return "it mentioned calories, weight, bodies, dieting, jargon, or good/bad foods";
  const bad = r.levelUp.find((t) => textConflict(t.tip, profile));
  if (bad) return `a suggestion conflicted with the athlete's allergies or diet ("${bad.tip}")`;
  if (r.working.length === 0 || r.levelUp.length === 0) return "it needs 1–2 working tips and 1–2 level-up tips";
  return null;
}

function clampTips(tips: Tip[], profile: ProfileForAI, checkConflicts: boolean) {
  return tips
    .map((t) => ({ tip: t.tip.trim().slice(0, 220), why: t.why.trim().slice(0, 220) }))
    .filter((t) => t.tip && !hasBannedLanguage(tipText(t)) && (!checkConflicts || !textConflict(t.tip, profile)))
    .slice(0, 2);
}

/** Final safety net on any AnalyzeResult before it reaches the athlete. */
export function sanitizeAnalyze(r: AnalyzeResult, mealType: GuideSlug, profile: ProfileForAI): AnalyzeResult {
  if (!r.isFood || r.foods.length === 0) {
    return { ...r, isFood: false, foods: [], working: [], levelUp: [], headline: "", plateEstimate: { energy: 0, muscle: 0, color: 0 } };
  }
  const foods = r.foods.slice(0, 15).map((f) => ({
    name: f.name.trim().slice(0, 60) || "food",
    category: f.category,
    emoji: f.emoji?.trim().slice(0, 8) || categorizeFood(f.name).emoji,
  }));

  const local = buildLocalFeedback(foods, mealType, profile);

  let { energy, muscle, color } = r.plateEstimate;
  [energy, muscle, color] = [energy, muscle, color].map((x) => (Number.isFinite(x) && x > 0 ? x : 0));
  const total = energy + muscle + color;
  const plateEstimate = total > 0 ? { energy: energy / total, muscle: muscle / total, color: color / total } : local.plateEstimate;

  const working = clampTips(r.working, profile, false);
  const levelUp = clampTips(r.levelUp, profile, true);

  // "Great" needs all three groups on the plate; otherwise cap it at "good".
  const groups = (["energy", "muscle", "color"] as const).filter((k) => plateEstimate[k] >= 0.08).length;
  const rating = r.rating === "great" && groups < 3 ? "good" : r.rating;
  const aiHeadline = r.headline && !hasBannedLanguage(r.headline) && rating === r.rating ? r.headline.slice(0, 80) : "";

  return {
    isFood: true,
    confidence: r.confidence,
    foods,
    plateEstimate,
    headline: aiHeadline || (rating === local.rating ? local.headline : rating === "good" ? "Solid plate! Let's level it up 💪" : local.headline),
    rating,
    working: working.length ? working : local.working,
    levelUp: levelUp.length ? levelUp : local.levelUp,
    hydrationReminder: !foods.some((f) => f.category === "drink"),
  };
}

const ADULT_WORDS = /\b(stove|oven|bake|roast|boil|fry|fried|saut[eé]|pan|skillet|knife|cut|chop|slice|dice|grill|toast(er)? oven|broil|simmer|hot)\b/i;

/** Why a generated recipe is unsafe for this athlete, or null. */
export function recipeIssue(r: GeneratedRecipe, profile: ProfileForAI): string | null {
  const known = new Set<string>(ALLERGENS.map((a) => a.key));
  const allergyHit = profile.allergies.find((a) => known.has(a) && r.contains.includes(a as GeneratedRecipe["contains"][number]));
  if (allergyHit) return `the recipe contains ${allergyHit}, which the athlete is allergic to`;
  const text = [r.title, ...r.ingredients.map((i) => i.item)].join(" ; ");
  const conflict = textConflict(text, profile);
  if (conflict) return `an ingredient conflicts with the athlete's needs (${conflict})`;
  if (hasBannedLanguage([r.title, r.why, ...r.steps.map((s) => s.text)].join(" "))) return "it mentioned calories, weight, bodies, or dieting";
  if (r.steps.length === 0 || r.ingredients.length === 0) return "it needs ingredients and steps";
  return null;
}

/** The AI's allergen list plus any allergen we can spot in the ingredient names (e.g. tortilla → gluten). */
function withDetectedAllergens(r: GeneratedRecipe): GeneratedRecipe["contains"] {
  const text = r.ingredients.map((i) => i.item.toLowerCase()).join(" ; ");
  const found = new Set<GeneratedRecipe["contains"][number]>(r.contains);
  for (const [key, words] of Object.entries(ALLERGEN_KEYWORDS) as [AllergenKey, string[]][]) {
    if (words.some((w) => text.includes(w))) found.add(key as GeneratedRecipe["contains"][number]);
  }
  return [...found];
}

/** Normalize a generated recipe and force adult-help flags on risky steps. */
export function sanitizeRecipe(r: GeneratedRecipe) {
  return {
    ...r,
    title: r.title.slice(0, 80),
    emoji: r.emoji.trim().slice(0, 8) || "🍽️",
    timeMinutes: Math.max(1, Math.min(120, Math.round(r.timeMinutes) || 15)),
    servings: Math.max(1, Math.min(8, Math.round(r.servings) || 1)),
    ingredients: r.ingredients.slice(0, 15),
    contains: withDetectedAllergens(r),
    steps: r.steps.slice(0, 10).map((s) => ({ text: s.text, needsAdult: s.needsAdult || ADULT_WORDS.test(s.text.replace(/butter knife|microwave/gi, "")) })),
    swaps: r.swaps.slice(0, 3),
    addNextTime: r.addNextTime.slice(0, 2),
  };
}
