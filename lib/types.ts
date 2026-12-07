export type GuideSlug = "pregame" | "recovery" | "everyday";

/** URL slugs for guide pages (/guides/pre-game etc.). */
export type GuideUrlSlug = "pre-game" | "recovery" | "everyday";

export type Diet = "none" | "vegetarian" | "vegan" | "pescatarian" | "halal" | "kosher";

export type PracticeTime = "morning" | "afterschool" | "evening" | "varies";

export type Profile = {
  name?: string;
  age: number; // 10–17 (17 = "17+")
  sport: string;
  practiceTime: PracticeTime;
  gameDays: string[]; // ["Sat"]
  allergies: string[]; // allergen keys (see content/allergens.ts) or free text
  diet: Diet;
  dislikes?: string;
  habitId?: string;
  habitChecks: string[]; // local ISO dates, YYYY-MM-DD
  createdAt: string;
};

/** The parts of the profile the AI routes need. Never includes name. */
export type ProfileForAI = Pick<Profile, "age" | "sport" | "allergies" | "diet" | "dislikes">;

export type Recipe = {
  id: string;
  title: string;
  emoji: string;
  guides: GuideSlug[];
  timeMinutes: number;
  difficulty: "Easy" | "Medium";
  servings: number;
  ingredients: { item: string; amount: string }[];
  steps: { text: string; needsAdult?: boolean }[];
  contains: string[]; // allergen keys
  diets: string[]; // diets this recipe fits as written, e.g. ["vegetarian"]
  why: string;
  swaps?: string[];
  isSnack?: boolean;
};

export type FoodCategory = "energy" | "muscle" | "color" | "drink" | "treat" | "other";

export type PlateSplit = { energy: number; muscle: number; color: number };
