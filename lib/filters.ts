import type { Diet, GuideSlug, Profile, Recipe } from "./types";
import { ALLERGENS, ALLERGEN_KEYWORDS, MEAT_WORDS, PORK_WORDS, SEAFOOD_WORDS, ANIMAL_PRODUCT_WORDS, allergenLabel, type AllergenKey } from "@/content/allergens";
import { RECIPES } from "@/content/recipes";

type FoodNeeds = Pick<Profile, "allergies" | "diet"> & { dislikes?: string };

const KNOWN_KEYS = new Set<string>(ALLERGENS.map((a) => a.key));

function recipeText(r: Recipe) {
  return [r.title, ...r.ingredients.map((i) => i.item)].join(" ").toLowerCase();
}

/** Allergies (known keys + custom text) that this recipe conflicts with. */
export function recipeAllergyConflicts(recipe: Recipe, allergies: string[]): string[] {
  const text = recipeText(recipe);
  return allergies.filter((a) => {
    if (KNOWN_KEYS.has(a)) return recipe.contains.includes(a);
    const word = a.trim().toLowerCase();
    return word.length > 1 && text.includes(word);
  });
}

export function fitsDiet(recipe: Recipe, diet: Diet): boolean {
  const d = recipe.diets;
  switch (diet) {
    case "none":
      return true;
    case "vegan":
      return d.includes("vegan");
    case "vegetarian":
      return d.includes("vegetarian") || d.includes("vegan");
    case "pescatarian":
      return d.includes("pescatarian") || d.includes("vegetarian") || d.includes("vegan");
    case "halal":
      return d.includes("halal");
    case "kosher":
      return d.includes("kosher");
  }
}

export type RecipeFit = { recipe: Recipe; fits: boolean; reasons: string[] };

export function checkRecipe(recipe: Recipe, needs?: FoodNeeds | null): RecipeFit {
  if (!needs) return { recipe, fits: true, reasons: [] };
  const reasons: string[] = [];
  const conflicts = recipeAllergyConflicts(recipe, needs.allergies);
  if (conflicts.length) reasons.push(`Contains ${conflicts.map(allergenLabel).join(", ").toLowerCase()}`);
  if (!fitsDiet(recipe, needs.diet)) reasons.push(`Not ${needs.diet} as written`);
  return { recipe, fits: reasons.length === 0, reasons };
}

/** Recipes for a guide, split into ones that fit this athlete and ones that don't. */
export function recipesForGuide(guide: GuideSlug, needs?: FoodNeeds | null) {
  const all = RECIPES.filter((r) => r.guides.includes(guide)).map((r) => checkRecipe(r, needs));
  // Primary-guide recipes first (a recipe's first guide is its "home" guide).
  all.sort((a, b) => Number(b.recipe.guides[0] === guide) - Number(a.recipe.guides[0] === guide));
  return { fitting: all.filter((x) => x.fits), notFitting: all.filter((x) => !x.fits) };
}

/** One fitting recipe for a guide, rotated by a seed (e.g. day of year). */
export function pickRecipe(guide: GuideSlug, needs: FoodNeeds | null | undefined, seed = 0): Recipe | undefined {
  const { fitting } = recipesForGuide(guide, needs);
  if (!fitting.length) return undefined;
  return fitting[Math.abs(seed) % fitting.length].recipe;
}

// ───────── Text safety net for AI output ─────────

function hasWord(text: string, word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z])${escaped}`, "i").test(text);
}

/** Returns the reason a piece of text conflicts with the athlete's food needs, or null. */
export function textConflict(text: string, needs: FoodNeeds): string | null {
  const lower = text.toLowerCase();
  for (const a of needs.allergies) {
    const words = KNOWN_KEYS.has(a) ? ALLERGEN_KEYWORDS[a as AllergenKey] : [a.toLowerCase().trim()];
    // "dairy-free", "nut-free", "egg-free" are fine.
    const cleaned = lower.replace(/\b[\w-]+-free\b/g, "").replace(/\bno (\w+)/g, "");
    if (words.some((w) => w && hasWord(cleaned, w))) return `allergy:${a}`;
  }
  const cleaned = lower.replace(/\b[\w-]+-free\b/g, "");
  if (needs.diet === "vegetarian" || needs.diet === "vegan" || needs.diet === "pescatarian") {
    if (MEAT_WORDS.some((w) => hasWord(cleaned, w))) return `diet:${needs.diet}`;
  }
  if (needs.diet === "vegetarian" || needs.diet === "vegan") {
    if (SEAFOOD_WORDS.some((w) => hasWord(cleaned, w))) return `diet:${needs.diet}`;
  }
  if (needs.diet === "vegan") {
    // Allow plant milks/yogurts ("soy milk", "oat milk", "almond milk", "coconut yogurt").
    const plantSafe = cleaned.replace(/\b(soy|oat|almond|rice|coconut|plant|pea|cashew)[\s-]+(milk|yogurt|yoghurt|cheese|butter)\b/g, "");
    if (ANIMAL_PRODUCT_WORDS.some((w) => hasWord(plantSafe, w))) return `diet:vegan`;
  }
  if (needs.diet === "halal" || needs.diet === "kosher") {
    if (PORK_WORDS.some((w) => hasWord(cleaned, w))) return `diet:${needs.diet}`;
  }
  return null;
}

/** Words that must never appear in Plate Coach output (no calories, weight, or body talk). */
const BANNED_PATTERNS = [
  /calori/i,
  /\bkcal\b/i,
  /\bbmi\b/i,
  /\bweigh(t|s|ing)?\b/i,
  /\bpounds?\b(?! of)/i,
  /\bdieting\b/i,
  /\b(on|go on|start) a diet\b/i,
  /\bskinny\b/i,
  /\bfat(ty)? (body|kid|person)\b/i,
  /\bbody (fat|shape|size)\b/i,
  /\blose\b.*\b(fat|weight)\b/i,
  /\bjunk food\b/i,
  /\bbad food/i,
  /\bunhealthy\b/i,
  /\bmacronutrient/i,
  /\bglycogen\b/i,
  /\bglycemic\b/i,
];

export function hasBannedLanguage(text: string): boolean {
  return BANNED_PATTERNS.some((re) => re.test(text));
}
