import type { GuideSlug, GuideUrlSlug, PlateSplit } from "@/lib/types";

export type BuildItem = { category: "energy" | "muscle" | "color" | "hydrate"; text: string; emojis: string };

export type Guide = {
  slug: GuideSlug;
  urlSlug: GuideUrlSlug;
  name: string;
  emoji: string;
  tagline: string;
  plate: PlateSplit;
  plateLabel: string;
  when: string;
  build: BuildItem[];
  why: string[];
  avoid?: string[];
  hydration: string;
  goDeeper: string[];
  /** Tailwind classes for the guide's card accent. */
  tone: string;
};

export const GUIDES: Guide[] = [
  {
    slug: "pregame",
    urlSlug: "pre-game",
    name: "Pre-Game",
    emoji: "⚡",
    tagline: "Fuel up",
    plate: { energy: 0.5, muscle: 0.25, color: 0.25 },
    plateLabel: "½ energy · ¼ muscle · ¼ color",
    when: "2–3 hours before you play. Need something closer to game time? Grab a quick snack 30–60 minutes before.",
    build: [
      { category: "energy", text: "A big portion of energy foods: rice, pasta, bread, or potatoes", emojis: "🍚 🍝 🍞 🥔" },
      { category: "muscle", text: "Some lean protein: chicken, eggs, or beans", emojis: "🍗 🥚 🫘" },
      { category: "color", text: "A little fruit or veggies", emojis: "🍌 🥕 🍓" },
      { category: "hydrate", text: "A glass of water", emojis: "💧" },
    ],
    why: [
      "Carbs get stored in your muscles as fuel.",
      "More fuel in the tank means more energy late in the game, when it counts most.",
    ],
    avoid: [
      "Greasy or fried foods",
      "Lots of cheese",
      "Very spicy foods",
      "A huge new food you've never tried",
    ],
    hydration: "Sip water through the day, and drink a glass with your pre-game meal.",
    goDeeper: [
      "Your muscles store carbs like a battery. A big carb meal a few hours before a game charges that battery so you don't run out in the second half.",
      "Fat, lots of fiber, and big portions of protein take longer to digest. That's why we keep them smaller right before games, so your stomach feels light and ready.",
      "Eating 2–3 hours early gives your body time to digest. If you only have 30–60 minutes, go small and simple: a banana, toast, or crackers.",
    ],
    tone: "from-yellow-100 to-orange-100 dark:from-yellow-950/50 dark:to-orange-950/40",
  },
  {
    slug: "recovery",
    urlSlug: "recovery",
    name: "Recovery",
    emoji: "🔄",
    tagline: "Refuel & rebuild",
    plate: { energy: 1 / 3, muscle: 1 / 3, color: 1 / 3 },
    plateLabel: "⅓ energy · ⅓ muscle · ⅓ color",
    when: "Within about an hour after practice or a game.",
    build: [
      { category: "muscle", text: "Protein to help your muscles repair: chicken, eggs, yogurt, beans, or tofu", emojis: "🍗 🥚 🥛 🫘" },
      { category: "energy", text: "Carbs to refill your energy: rice, bread, pasta, or fruit", emojis: "🍚 🍞 🍝" },
      { category: "color", text: "Fruits or veggies", emojis: "🍓 🥦 🍊" },
      { category: "hydrate", text: "Water or milk", emojis: "💧 🥛" },
    ],
    why: [
      "Practice makes tiny tears in your muscles. Protein helps fix them so you come back stronger.",
      "Carbs refill your tank so you're ready for tomorrow.",
    ],
    hydration: "Drink water or milk after you play. You lose water when you sweat, even when it's cold out.",
    goDeeper: [
      "The hour after hard exercise is a great time to eat, because your muscles are ready to soak up fuel and start repairing.",
      "Pairing protein with carbs works better than protein alone. Carbs refill your energy, and protein does the repair work.",
      "Chocolate milk is a popular recovery drink because it has carbs, protein, and fluid all in one.",
    ],
    tone: "from-red-100 to-rose-100 dark:from-red-950/50 dark:to-rose-950/40",
  },
  {
    slug: "everyday",
    urlSlug: "everyday",
    name: "Everyday",
    emoji: "🌱",
    tagline: "Grow strong",
    plate: { energy: 0.33, muscle: 0.25, color: 0.42 },
    plateLabel: "⅓ energy · ¼ muscle · ~⅖ color",
    when: "Regular meals on rest days or light days.",
    build: [
      { category: "color", text: "Fill about half your plate with colorful fruits and veggies", emojis: "🥦 🥕 🍎 🫑" },
      { category: "energy", text: "Whole grains like brown rice, whole wheat bread, or oats", emojis: "🍚 🍞 🥣" },
      { category: "muscle", text: "Protein like chicken, fish, eggs, beans, or tofu", emojis: "🍗 🐟 🥚 🫘" },
      { category: "hydrate", text: "Water with your meal", emojis: "💧" },
    ],
    why: [
      "Your body is growing every day.",
      "Color foods give you vitamins that help you stay healthy and heal faster.",
    ],
    hydration: "Keep a water bottle with you. Try to drink some with every meal.",
    goDeeper: [
      "Different colors mean different vitamins. Orange foods like carrots help your eyes, and green foods like spinach help your blood carry oxygen.",
      "Whole grains have more fiber than white bread or white rice, so they give you steady energy that lasts.",
      "Rest days are when your body does a lot of its building. Eating well on those days helps you come back stronger.",
    ],
    tone: "from-green-100 to-emerald-100 dark:from-green-950/50 dark:to-emerald-950/40",
  },
];

export function getGuide(slug: GuideSlug) {
  return GUIDES.find((g) => g.slug === slug)!;
}

export function getGuideByUrlSlug(urlSlug: string) {
  return GUIDES.find((g) => g.urlSlug === urlSlug || g.slug === urlSlug);
}

export const MEAL_TYPES: { slug: GuideSlug; label: string; emoji: string }[] = GUIDES.map((g) => ({
  slug: g.slug,
  label: g.name,
  emoji: g.emoji,
}));
