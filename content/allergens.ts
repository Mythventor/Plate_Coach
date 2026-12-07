/** Allergy chips shown in onboarding. `key` is what we store and what recipes list in `contains`. */
export const ALLERGENS = [
  { key: "peanuts", label: "Peanuts", emoji: "🥜" },
  { key: "tree nuts", label: "Tree nuts", emoji: "🌰" },
  { key: "dairy", label: "Dairy", emoji: "🥛" },
  { key: "eggs", label: "Eggs", emoji: "🥚" },
  { key: "gluten", label: "Gluten/Wheat", emoji: "🌾" },
  { key: "soy", label: "Soy", emoji: "🫘" },
  { key: "fish", label: "Fish", emoji: "🐟" },
  { key: "shellfish", label: "Shellfish", emoji: "🦐" },
  { key: "sesame", label: "Sesame", emoji: "⚪" },
] as const;

export type AllergenKey = (typeof ALLERGENS)[number]["key"];

export function allergenLabel(key: string) {
  return ALLERGENS.find((a) => a.key === key)?.label ?? key;
}

/**
 * Words that signal an allergen in free text (AI tips, ingredient names).
 * Used as a server-side safety net on AI output and for custom ingredient checks.
 */
export const ALLERGEN_KEYWORDS: Record<AllergenKey, string[]> = {
  peanuts: ["peanut", "pb&j", "pb and j", "pb & banana", "satay"],
  "tree nuts": ["almond", "walnut", "cashew", "pecan", "pistachio", "hazelnut", "macadamia", "nutella", "tree nut", "mixed nuts", "trail mix"],
  dairy: ["milk", "cheese", "yogurt", "yoghurt", "butter", "cream", "whey", "ice cream", "quesadilla", "parfait", "kefir", "cottage", "mozzarella", "cheddar", "parmesan"],
  eggs: ["egg", "omelet", "omelette", "frittata", "mayo", "mayonnaise"],
  gluten: ["bread", "toast", "pasta", "noodle", "wheat", "tortilla", "bagel", "pita", "cracker", "cereal", "granola", "muffin", "pancake", "waffle", "wrap", "couscous", "barley", "spaghetti", "sandwich", "bun", "roll"],
  soy: ["soy", "tofu", "edamame", "tempeh", "soymilk", "soy milk", "miso"],
  fish: ["fish", "salmon", "tuna", "cod", "tilapia", "sardine", "anchov", "trout"],
  shellfish: ["shrimp", "prawn", "crab", "lobster", "shellfish", "clam", "mussel", "oyster", "scallop"],
  sesame: ["sesame", "tahini", "hummus"],
};

/** Words that conflict with plant-based diets. */
export const MEAT_WORDS = ["chicken", "beef", "turkey", "pork", "ham", "bacon", "sausage", "steak", "meatball", "meat", "jerky", "pepperoni", "salami", "lamb", "hot dog", "burger"];
export const SEAFOOD_WORDS = [...ALLERGEN_KEYWORDS.fish, ...ALLERGEN_KEYWORDS.shellfish];
export const ANIMAL_PRODUCT_WORDS = [...ALLERGEN_KEYWORDS.dairy, ...ALLERGEN_KEYWORDS.eggs, "honey", "gelatin"];
export const PORK_WORDS = ["pork", "ham", "bacon", "pepperoni", "salami", "prosciutto", "chorizo"];
