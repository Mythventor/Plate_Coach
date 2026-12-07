import type { GuideSlug, Profile } from "./types";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Local calendar date as YYYY-MM-DD (not UTC, so "today" matches the kid's day). */
export function localISODate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function dayName(d = new Date()) {
  return DAY_NAMES[d.getDay()];
}

export function dayOfYear(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86_400_000);
}

/** Monday→Sunday dates of the week containing `d`. */
export function currentWeek(d = new Date()) {
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (monday.getDay() + 6) % 7; // days since Monday
  monday.setDate(monday.getDate() - offset);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    return { iso: localISODate(day), label: dayName(day), isToday: localISODate(day) === localISODate(d), isFuture: day > d };
  });
}

/** Consecutive checked days ending today (or yesterday, if today isn't checked yet). */
export function streakLength(checks: string[], today = new Date()) {
  const set = new Set(checks);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!set.has(localISODate(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (set.has(localISODate(cursor))) {
    n++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return n;
}

/**
 * Which plate fits today: game day → Pre-Game; practice day → Recovery; otherwise Everyday.
 * We only know game days, so we treat school days (Mon–Fri) as practice days.
 */
export function todaysGuide(profile: Pick<Profile, "gameDays" | "practiceTime"> | null | undefined, d = new Date()): {
  guide: GuideSlug;
  reason: string;
} {
  const today = dayName(d);
  if (profile?.gameDays.includes(today)) return { guide: "pregame", reason: "It's game day!" };
  const weekday = d.getDay() >= 1 && d.getDay() <= 5;
  if (profile && weekday) {
    const when =
      profile.practiceTime === "morning"
        ? "after morning practice"
        : profile.practiceTime === "evening"
          ? "after evening practice"
          : profile.practiceTime === "afterschool"
            ? "after practice"
            : "after you train";
    return { guide: "recovery", reason: `Practice day: refuel ${when}.` };
  }
  return { guide: "everyday", reason: "Rest day: grow strong." };
}
