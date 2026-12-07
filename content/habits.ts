export type Habit = { id: string; emoji: string; title: string; why: string };

export const HABITS: Habit[] = [
  {
    id: "breakfast",
    emoji: "🍳",
    title: "Eat breakfast before school or practice",
    why: "Your body runs out of fuel overnight. Breakfast refills the tank so you can focus and play hard.",
  },
  {
    id: "water-bottle",
    emoji: "💧",
    title: "Bring a water bottle to practice",
    why: "Even a little thirst can make you slower and more tired. Water keeps you sharp.",
  },
  {
    id: "recovery-snack",
    emoji: "🔄",
    title: "Eat a recovery snack within an hour after practice",
    why: "Your muscles are ready to rebuild right after you play. A snack helps them recover faster.",
  },
  {
    id: "fruit-veggie",
    emoji: "🌈",
    title: "Have a fruit or veggie at every meal",
    why: "Color foods give you vitamins that help you stay healthy and heal faster.",
  },
  {
    id: "pregame-snack",
    emoji: "🥪",
    title: "Pack a pre-game snack in my bag",
    why: "Having a snack ready means you never play on an empty tank.",
  },
  {
    id: "bedtime",
    emoji: "😴",
    title: "Get to bed on time before game days",
    why: "Sleep is when your body recharges and your muscles grow. Rested athletes react faster.",
  },
];

export function getHabit(id?: string) {
  return HABITS.find((h) => h.id === id);
}
