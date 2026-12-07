import { Apple, Cookie, Droplet, Dumbbell, Utensils, Zap, type LucideIcon } from "lucide-react";

export type BadgeCategory = "energy" | "muscle" | "color" | "hydrate" | "drink" | "treat" | "other";

export const CATEGORY_META: Record<
  BadgeCategory,
  { label: string; short: string; icon: LucideIcon; emoji: string; pill: string; dot: string }
> = {
  energy: {
    label: "Energy food (carbs)",
    short: "Energy",
    icon: Zap,
    emoji: "🍚",
    pill: "bg-yellow-100 text-yellow-900 ring-yellow-300 dark:bg-yellow-400/15 dark:text-yellow-200 dark:ring-yellow-400/30",
    dot: "bg-energy",
  },
  muscle: {
    label: "Muscle food (protein)",
    short: "Muscle",
    icon: Dumbbell,
    emoji: "🍗",
    pill: "bg-red-100 text-red-900 ring-red-300 dark:bg-red-400/15 dark:text-red-200 dark:ring-red-400/30",
    dot: "bg-muscle",
  },
  color: {
    label: "Color food (fruits & veggies)",
    short: "Color",
    icon: Apple,
    emoji: "🥦",
    pill: "bg-green-100 text-green-900 ring-green-300 dark:bg-green-400/15 dark:text-green-200 dark:ring-green-400/30",
    dot: "bg-veg",
  },
  hydrate: {
    label: "Water",
    short: "Water",
    icon: Droplet,
    emoji: "💧",
    pill: "bg-blue-100 text-blue-900 ring-blue-300 dark:bg-blue-400/15 dark:text-blue-200 dark:ring-blue-400/30",
    dot: "bg-hydrate",
  },
  drink: {
    label: "Drink",
    short: "Drink",
    icon: Droplet,
    emoji: "🥤",
    pill: "bg-blue-100 text-blue-900 ring-blue-300 dark:bg-blue-400/15 dark:text-blue-200 dark:ring-blue-400/30",
    dot: "bg-hydrate",
  },
  treat: {
    label: "Treat",
    short: "Treat",
    icon: Cookie,
    emoji: "🍪",
    pill: "bg-purple-100 text-purple-900 ring-purple-300 dark:bg-purple-400/15 dark:text-purple-200 dark:ring-purple-400/30",
    dot: "bg-purple-400",
  },
  other: {
    label: "Other",
    short: "Other",
    icon: Utensils,
    emoji: "🍽️",
    pill: "bg-slate-100 text-slate-800 ring-slate-300 dark:bg-slate-400/15 dark:text-slate-200 dark:ring-slate-400/30",
    dot: "bg-slate-400",
  },
};
