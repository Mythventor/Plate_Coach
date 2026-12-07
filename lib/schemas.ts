import { z } from "zod";

// NOTE: These schemas are also sent to the model as structured-output formats,
// so they avoid numeric/length constraints (not supported there). We enforce
// limits ourselves after parsing (see lib/guards.ts).

export const MealTypeSchema = z.enum(["pregame", "recovery", "everyday"]);
export const DietSchema = z.enum(["none", "vegetarian", "vegan", "pescatarian", "halal", "kosher"]);
export const FoodCategorySchema = z.enum(["energy", "muscle", "color", "drink", "treat", "other"]);

export const FoodSchema = z.object({
  name: z.string(),
  category: FoodCategorySchema,
  emoji: z.string(),
});

export const TipSchema = z.object({ tip: z.string(), why: z.string() });

export const AnalyzeResultSchema = z.object({
  isFood: z.boolean(),
  confidence: z.enum(["high", "medium", "low"]),
  foods: z.array(FoodSchema),
  plateEstimate: z.object({ energy: z.number(), muscle: z.number(), color: z.number() }),
  headline: z.string(),
  rating: z.enum(["great", "good", "level_up"]),
  working: z.array(TipSchema),
  levelUp: z.array(TipSchema),
  hydrationReminder: z.boolean(),
});

export type AnalyzeResult = z.infer<typeof AnalyzeResultSchema>;
export type Food = z.infer<typeof FoodSchema>;
export type Tip = z.infer<typeof TipSchema>;

/** Profile fields the AI routes accept. Never the athlete's name. */
export const ProfileForAISchema = z.object({
  age: z.number().int().min(8).max(19),
  sport: z.string().max(60),
  allergies: z.array(z.string().max(60)).max(20),
  diet: DietSchema,
  dislikes: z.string().max(200).optional(),
});

export const AnalyzeRequestSchema = z.object({
  imageBase64: z.string().min(100).max(11_000_000),
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  mealType: MealTypeSchema,
  profile: ProfileForAISchema,
});

export const FeedbackRequestSchema = z.object({
  foods: z
    .array(z.object({ name: z.string().min(1).max(60), category: FoodCategorySchema.optional(), emoji: z.string().max(16).optional() }))
    .max(25),
  mealType: MealTypeSchema,
  profile: ProfileForAISchema,
});

export const CookRequestSchema = z.object({
  ingredients: z.array(z.string().min(1).max(40)).min(1).max(25),
  goal: MealTypeSchema,
  timeLimit: z.enum(["10", "20", "30+"]),
  profile: ProfileForAISchema,
});

export const GeneratedRecipeSchema = z.object({
  title: z.string(),
  emoji: z.string(),
  timeMinutes: z.number(),
  difficulty: z.enum(["Easy", "Medium"]),
  servings: z.number(),
  ingredients: z.array(z.object({ item: z.string(), amount: z.string() })),
  steps: z.array(z.object({ text: z.string(), needsAdult: z.boolean() })),
  contains: z.array(z.enum(["peanuts", "tree nuts", "dairy", "eggs", "gluten", "soy", "fish", "shellfish", "sesame"])),
  diets: z.array(z.enum(["vegetarian", "vegan", "pescatarian", "halal", "kosher"])),
  why: z.string(),
  swaps: z.array(z.string()),
  addNextTime: z.array(z.string()),
});

export type GeneratedRecipe = z.infer<typeof GeneratedRecipeSchema>;
