import type { AnalyzeResult, Food, Tip } from "./schemas";
import type { FoodCategory, GuideSlug, ProfileForAI } from "./types";
import { textConflict } from "./filters";
import { getGuide } from "@/content/guides";

/**
 * Rule-based Coach. Used for mock mode, for re-running feedback after the athlete
 * edits the food list without a network, and as a safe fallback if the AI fails.
 */

const FOOD_DICT: { words: string[]; category: FoodCategory; emoji: string }[] = [
  { words: ["water"], category: "drink", emoji: "💧" },
  { words: ["chocolate milk"], category: "drink", emoji: "🥛" },
  { words: ["milk", "smoothie", "juice", "sports drink", "gatorade", "lemonade", "tea"], category: "drink", emoji: "🥤" },
  { words: ["soda", "pop", "cola"], category: "treat", emoji: "🥤" },
  { words: ["cookie", "cake", "candy", "chocolate", "ice cream", "donut", "brownie", "chips", "fries", "cupcake"], category: "treat", emoji: "🍪" },
  { words: ["chicken", "turkey", "beef", "steak", "pork", "ham", "fish", "salmon", "tuna", "shrimp", "egg", "tofu", "tempeh", "bean", "lentil", "chickpea", "hummus", "yogurt", "cheese", "meatball", "peanut butter", "nut", "edamame", "sausage", "burger"], category: "muscle", emoji: "🍗" },
  { words: ["rice", "pasta", "spaghetti", "noodle", "bread", "toast", "bagel", "tortilla", "wrap", "pita", "potato", "oat", "cereal", "granola", "quinoa", "cracker", "pancake", "waffle", "corn", "couscous", "bun", "roll", "muffin", "pretzel"], category: "energy", emoji: "🍚" },
  { words: ["broccoli", "carrot", "spinach", "salad", "lettuce", "pepper", "tomato", "cucumber", "pea", "green bean", "kale", "zucchini", "veggie", "vegetable", "asparagus", "cauliflower", "avocado", "salsa", "apple", "banana", "orange", "berry", "berries", "strawberr", "blueberr", "grape", "melon", "mango", "pineapple", "kiwi", "pear", "peach", "fruit", "raisin", "cabbage", "mushroom", "onion", "squash"], category: "color", emoji: "🥦" },
];

const EMOJI_HINTS: Record<string, string> = {
  rice: "🍚", pasta: "🍝", spaghetti: "🍝", bread: "🍞", toast: "🍞", bagel: "🥯", potato: "🥔", tortilla: "🫓", oat: "🥣", cereal: "🥣", pancake: "🥞", corn: "🌽",
  chicken: "🍗", turkey: "🦃", beef: "🥩", steak: "🥩", fish: "🐟", salmon: "🐟", shrimp: "🍤", egg: "🥚", tofu: "🧈", bean: "🫘", yogurt: "🥛", cheese: "🧀", burger: "🍔",
  broccoli: "🥦", carrot: "🥕", salad: "🥗", lettuce: "🥬", spinach: "🥬", pepper: "🫑", tomato: "🍅", cucumber: "🥒", avocado: "🥑", apple: "🍎", banana: "🍌", orange: "🍊",
  strawberr: "🍓", berr: "🫐", grape: "🍇", melon: "🍉", mango: "🥭", pineapple: "🍍", water: "💧", milk: "🥛", juice: "🧃", fries: "🍟", cookie: "🍪", pizza: "🍕",
};

export function categorizeFood(name: string): { category: FoodCategory; emoji: string } {
  const n = name.toLowerCase();
  if (n.includes("pizza")) return { category: "energy", emoji: "🍕" };
  const hit = FOOD_DICT.find((d) => d.words.some((w) => n.includes(w)));
  const emojiKey = Object.keys(EMOJI_HINTS).find((k) => n.includes(k));
  return {
    category: hit?.category ?? "other",
    emoji: emojiKey ? EMOJI_HINTS[emojiKey] : hit?.emoji ?? "🍽️",
  };
}

const MEAL_WORD: Record<GuideSlug, string> = { pregame: "pre-game", recovery: "recovery", everyday: "everyday" };

const HEAVY_WORDS = ["fried", "fries", "pizza", "burger", "chips", "cheese", "spicy", "nugget", "bacon", "sausage"];

const SUGGESTIONS: Record<"energy" | "muscle" | "color", string[]> = {
  energy: ["rice", "a banana", "whole wheat toast", "a baked potato", "pasta", "oatmeal"],
  muscle: ["grilled chicken", "beans", "eggs", "Greek yogurt", "tofu", "turkey", "lentils"],
  color: ["broccoli", "an apple", "carrot sticks", "berries", "an orange", "a side salad"],
};

const WHY: Record<"energy" | "muscle" | "color", (sport: string) => string> = {
  energy: (s) => `Carbs are your muscles' fuel, so you keep your speed all through ${s}.`,
  muscle: (s) => `Protein helps your muscles repair and get stronger for ${s}.`,
  color: () => "Fruits and veggies give you vitamins that help you stay healthy and heal faster.",
};

const LABEL = { energy: "energy foods (carbs)", muscle: "muscle foods (protein)", color: "color foods (fruits & veggies)" } as const;

function pickSuggestion(cat: "energy" | "muscle" | "color", profile: ProfileForAI, onPlate: string) {
  const dislikes = (profile.dislikes ?? "").toLowerCase();
  const core = (s: string) => s.replace(/^(a|an|some) /, "").split(" ").pop()!.replace(/s$/, "").toLowerCase();
  return SUGGESTIONS[cat].find(
    (s) =>
      !textConflict(s, profile) &&
      !onPlate.includes(core(s)) &&
      !dislikes.split(/[,\n]/).some((d) => d.trim() && s.toLowerCase().includes(d.trim()))
  );
}

export function buildLocalFeedback(foodsIn: { name: string; category?: FoodCategory; emoji?: string }[], mealType: GuideSlug, profile: ProfileForAI): AnalyzeResult {
  const foods: Food[] = foodsIn.map((f) => {
    const guess = categorizeFood(f.name);
    return { name: f.name, category: f.category ?? guess.category, emoji: f.emoji ?? guess.emoji };
  });
  const sport = profile.sport ? profile.sport.toLowerCase() : "your sport";
  const counts = { energy: 0, muscle: 0, color: 0 };
  foods.forEach((f) => {
    if (f.category === "energy" || f.category === "muscle" || f.category === "color") counts[f.category] += 1;
  });
  const total = counts.energy + counts.muscle + counts.color;

  if (foods.length === 0) {
    return {
      isFood: false, confidence: "high", foods: [], plateEstimate: { energy: 0, muscle: 0, color: 0 },
      headline: "", rating: "level_up", working: [], levelUp: [], hydrationReminder: true,
    };
  }

  const plate = total ? { energy: counts.energy / total, muscle: counts.muscle / total, color: counts.color / total } : { energy: 0, muscle: 0, color: 0 };
  const goal = getGuide(mealType).plate;
  const present = (["energy", "muscle", "color"] as const).filter((k) => counts[k] > 0);
  const missing = (["energy", "muscle", "color"] as const).filter((k) => counts[k] === 0);
  const maxGap = Math.max(...(["energy", "muscle", "color"] as const).map((k) => Math.abs(plate[k] - goal[k])));
  const heavy = mealType === "pregame" ? foods.find((f) => HEAVY_WORDS.some((w) => f.name.toLowerCase().includes(w))) : undefined;
  const hasDrink = foods.some((f) => f.category === "drink");

  let rating: AnalyzeResult["rating"] = present.length === 3 && maxGap <= 0.2 ? "great" : present.length >= 2 ? "good" : "level_up";
  if (heavy && rating === "great") rating = "good";

  const working: Tip[] = [];
  for (const k of present) {
    const example = foods.find((f) => f.category === k)!;
    working.push({ tip: `Nice! The ${example.name.toLowerCase()} gives you ${LABEL[k]}.`, why: WHY[k](sport) });
    if (working.length === 2) break;
  }
  if (working.length === 0) {
    working.push({ tip: "You're eating before or after you play. That's a great habit!", why: `Regular meals keep you ready for ${sport}.` });
  }
  if (hasDrink && working.length < 2) {
    working.push({ tip: "You've got a drink with your meal. Great job!", why: "Staying hydrated keeps you quick and focused." });
  }

  const levelUp: Tip[] = [];
  if (heavy) {
    levelUp.push({
      tip: `Save the ${heavy.name.toLowerCase()} for after the game.`,
      why: "Heavy or greasy foods can sit in your stomach while you play.",
    });
  }
  const onPlate = foods.map((f) => f.name.toLowerCase()).join(" ");
  const addTip = (k: "energy" | "muscle" | "color", more: boolean) => {
    if (levelUp.length >= 2) return;
    const s = pickSuggestion(k, profile, onPlate);
    if (!s) return;
    levelUp.push({ tip: more ? `Add a bit more ${LABEL[k]}, like ${s}.` : `Add ${s} for ${LABEL[k]}.`, why: WHY[k](sport) });
  };
  missing.forEach((k) => addTip(k, false));
  if (!hasDrink && levelUp.length < 2) {
    levelUp.push({ tip: "Add a glass of water.", why: "Even a little thirst can make you slower and more tired." });
  }
  (["energy", "muscle", "color"] as const).filter((k) => counts[k] > 0 && goal[k] - plate[k] > 0.15).forEach((k) => addTip(k, true));
  if (levelUp.length === 0) {
    levelUp.push(
      mealType === "pregame"
        ? { tip: "Eat this 2–3 hours before your game.", why: "That gives your body time to turn food into fuel." }
        : { tip: "Keep it up and try a new color food this week.", why: "Different colors give your body different vitamins." }
    );
  }

  const meal = MEAL_WORD[mealType];
  const headline =
    rating === "great" ? `Awesome ${meal} plate! 🏆` : rating === "good" ? `Solid ${meal} plate! 💪` : "Good start, let's level it up! 🚀";

  return {
    isFood: true,
    confidence: "high",
    foods,
    plateEstimate: plate,
    headline,
    rating,
    working: working.slice(0, 2),
    levelUp: levelUp.slice(0, 2),
    hydrationReminder: !hasDrink,
  };
}
