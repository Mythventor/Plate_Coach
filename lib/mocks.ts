import type { AnalyzeResult, GeneratedRecipe } from "./schemas";

/** Canned photo results for mock mode: one great, one good, one level-up. */
export const MOCK_ANALYZE: AnalyzeResult[] = [
  {
    isFood: true,
    confidence: "high",
    foods: [
      { name: "Grilled chicken", category: "muscle", emoji: "🍗" },
      { name: "White rice", category: "energy", emoji: "🍚" },
      { name: "Steamed broccoli", category: "color", emoji: "🥦" },
    ],
    plateEstimate: { energy: 0.45, muscle: 0.3, color: 0.25 },
    headline: "Awesome plate, champ! 🏆",
    rating: "great",
    working: [
      { tip: "Lots of rice means a full tank of energy foods.", why: "Carbs keep your legs going late in the game." },
      { tip: "The chicken gives you muscle food without feeling heavy.", why: "Protein helps your muscles repair after you play." },
    ],
    levelUp: [
      { tip: "Add a glass of water or milk.", why: "Even a little thirst can make you slower on the field." },
    ],
    hydrationReminder: true,
  },
  {
    isFood: true,
    confidence: "medium",
    foods: [
      { name: "Spaghetti with tomato sauce", category: "energy", emoji: "🍝" },
      { name: "Garlic bread", category: "energy", emoji: "🥖" },
      { name: "Glass of water", category: "drink", emoji: "💧" },
    ],
    plateEstimate: { energy: 0.85, muscle: 0.05, color: 0.1 },
    headline: "Solid plate! 💪",
    rating: "good",
    working: [
      { tip: "Pasta is a classic energy food.", why: "Carbs are your muscles' fuel for the whole game." },
      { tip: "Water with your meal. Nice!", why: "Staying hydrated keeps you quick and focused." },
    ],
    levelUp: [
      { tip: "Add beans or grilled chicken for muscle food.", why: "Protein helps your muscles repair so you come back stronger." },
      { tip: "Add a side of carrots or an apple.", why: "Color foods give you vitamins that help you heal faster." },
    ],
    hydrationReminder: false,
  },
  {
    isFood: true,
    confidence: "low",
    foods: [
      { name: "Cheeseburger", category: "muscle", emoji: "🍔" },
      { name: "French fries", category: "treat", emoji: "🍟" },
      { name: "Soda", category: "treat", emoji: "🥤" },
    ],
    plateEstimate: { energy: 0.45, muscle: 0.55, color: 0 },
    headline: "Good start, let's level it up! 🚀",
    rating: "level_up",
    working: [
      { tip: "The burger has muscle food in it.", why: "Protein helps your muscles get stronger after practice." },
    ],
    levelUp: [
      { tip: "Swap the soda for water or milk.", why: "Water keeps you cool and focused while you play." },
      { tip: "Add a fruit or a side salad.", why: "Color foods help your body heal bumps and bruises faster." },
    ],
    hydrationReminder: true,
  },
];

/** Canned "Cook With What I Have" recipes for mock mode. */
export const MOCK_RECIPES: GeneratedRecipe[] = [
  {
    title: "Cheesy Spinach & Egg Wraps",
    emoji: "🌯",
    timeMinutes: 12,
    difficulty: "Easy",
    servings: 2,
    ingredients: [
      { item: "Eggs", amount: "3" },
      { item: "Tortillas", amount: "2" },
      { item: "Shredded cheese", amount: "¼ cup" },
      { item: "Spinach", amount: "a big handful" },
      { item: "Oil, salt, and pepper", amount: "a little" },
    ],
    steps: [
      { text: "Crack the eggs into a bowl, add a pinch of salt and pepper, and whisk with a fork.", needsAdult: false },
      { text: "Heat a little oil in a pan over medium-low heat.", needsAdult: true },
      { text: "Add the spinach and stir for about 1 minute until it shrinks.", needsAdult: true },
      { text: "Pour in the eggs and stir slowly until they're cooked through.", needsAdult: true },
      { text: "Spoon the eggs onto the tortillas, sprinkle cheese on top, and roll them up.", needsAdult: false },
    ],
    contains: ["eggs", "dairy", "gluten"],
    diets: ["vegetarian"],
    why: "Eggs and cheese are muscle foods (protein) that help you recover, and the tortillas refill your energy foods (carbs).",
    swaps: ["No tortillas? Serve the eggs on toast."],
    addNextTime: ["A piece of fruit, like an orange or a banana"],
  },
  {
    title: "Banana Yogurt Power Bowl",
    emoji: "🥣",
    timeMinutes: 5,
    difficulty: "Easy",
    servings: 1,
    ingredients: [
      { item: "Yogurt", amount: "1 cup" },
      { item: "Banana", amount: "1" },
      { item: "Oats or cereal", amount: "¼ cup" },
      { item: "Honey (optional)", amount: "1 tsp" },
    ],
    steps: [
      { text: "Spoon the yogurt into a bowl.", needsAdult: false },
      { text: "Slice the banana with a butter knife and add it on top.", needsAdult: false },
      { text: "Sprinkle on the oats or cereal and a drizzle of honey.", needsAdult: false },
    ],
    contains: ["dairy"],
    diets: ["vegetarian"],
    why: "Yogurt gives you muscle food (protein) and the banana and oats give you energy foods (carbs) to refuel.",
    swaps: ["No dairy? Use soy or coconut yogurt."],
    addNextTime: [],
  },
  {
    title: "Rice & Bean Recovery Bowl",
    emoji: "🍚",
    timeMinutes: 10,
    difficulty: "Easy",
    servings: 2,
    ingredients: [
      { item: "Cooked rice", amount: "1½ cups" },
      { item: "Canned black beans, rinsed", amount: "1 can" },
      { item: "Frozen veggies", amount: "1 cup" },
      { item: "Salt, pepper, and cumin", amount: "a pinch each" },
    ],
    steps: [
      { text: "Put the beans and frozen veggies in a microwave-safe bowl.", needsAdult: false },
      { text: "Microwave 2 minutes, stir, then 1 more minute. Use an oven mitt, the bowl is hot!", needsAdult: true },
      { text: "Warm the rice in the microwave for 1 minute.", needsAdult: false },
      { text: "Mix it all together and add salt, pepper, and cumin.", needsAdult: false },
    ],
    contains: [],
    diets: ["vegan", "vegetarian", "pescatarian", "halal", "kosher"],
    why: "Beans give you plant muscle food (protein), rice refills your energy, and veggies add color foods.",
    swaps: ["Add salsa or a squeeze of lime for extra flavor."],
    addNextTime: [],
  },
];

let analyzeCounter = 0;
export function nextMockAnalyze() {
  const r = MOCK_ANALYZE[analyzeCounter % MOCK_ANALYZE.length];
  analyzeCounter++;
  return structuredClone(r);
}

export function mockDelay() {
  return new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000));
}
