"use client";

import { toast } from "sonner";
import type { Profile } from "./types";
import { localISODate, streakLength } from "./dates";

/** Adds today to the habit checks. Returns the new streak length (or null if already checked). */
export function checkInToday(profile: Profile, update: (patch: Partial<Profile>) => void): number | null {
  const today = localISODate();
  if (profile.habitChecks.includes(today)) return null;
  const checks = [...profile.habitChecks, today].slice(-120);
  update({ habitChecks: checks });
  const streak = streakLength(checks);
  if (streak === 7) toast.success("7-day streak! You're a habit champion! 🏆");
  else if (streak === 3) toast.success("3 days in a row! You're on fire! 🔥");
  else toast.success("Nice work! Checked in for today ✅");
  return streak;
}

export function undoToday(profile: Profile, update: (patch: Partial<Profile>) => void) {
  const today = localISODate();
  update({ habitChecks: profile.habitChecks.filter((d) => d !== today) });
}
