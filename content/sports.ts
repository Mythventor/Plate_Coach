export const SPORTS = [
  { name: "Soccer", emoji: "⚽" },
  { name: "Basketball", emoji: "🏀" },
  { name: "Football", emoji: "🏈" },
  { name: "Baseball/Softball", emoji: "⚾" },
  { name: "Volleyball", emoji: "🏐" },
  { name: "Track & Field", emoji: "🏃" },
  { name: "Swimming", emoji: "🏊" },
  { name: "Tennis", emoji: "🎾" },
  { name: "Hockey", emoji: "🏒" },
  { name: "Wrestling", emoji: "🤼" },
  { name: "Dance", emoji: "💃" },
] as const;

export function sportEmoji(sport?: string) {
  return SPORTS.find((s) => s.name === sport)?.emoji ?? "🏅";
}

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const PRACTICE_TIMES = [
  { value: "morning", label: "Morning", emoji: "🌅" },
  { value: "afterschool", label: "After school", emoji: "🎒" },
  { value: "evening", label: "Evening", emoji: "🌙" },
  { value: "varies", label: "It changes", emoji: "🔀" },
] as const;

export const DIETS = [
  { value: "none", label: "No preference" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "pescatarian", label: "Pescatarian" },
  { value: "halal", label: "Halal" },
  { value: "kosher", label: "Kosher" },
] as const;
