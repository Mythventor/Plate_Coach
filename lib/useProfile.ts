"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Profile } from "./types";
import { STORAGE_KEYS, readRaw, subscribeStorage, writeJSON, clearAllAppData } from "./storage";

// Cache the parsed profile per raw string so useSyncExternalStore gets a stable snapshot.
let lastRaw: string | null | undefined;
let lastProfile: Profile | null = null;

function getSnapshot(): Profile | null {
  const raw = readRaw(STORAGE_KEYS.profile);
  if (raw === lastRaw) return lastProfile;
  lastRaw = raw;
  try {
    lastProfile = raw ? normalize(JSON.parse(raw)) : null;
  } catch {
    lastProfile = null;
  }
  return lastProfile;
}

function getServerSnapshot(): Profile | null | undefined {
  return undefined;
}

function normalize(p: Partial<Profile>): Profile | null {
  if (!p || typeof p !== "object" || !p.sport) return null;
  return {
    name: p.name?.trim() || undefined,
    age: typeof p.age === "number" ? p.age : 13,
    sport: p.sport,
    practiceTime: p.practiceTime ?? "afterschool",
    gameDays: Array.isArray(p.gameDays) ? p.gameDays : [],
    allergies: Array.isArray(p.allergies) ? p.allergies : [],
    diet: p.diet ?? "none",
    dislikes: p.dislikes || undefined,
    habitId: p.habitId,
    habitChecks: Array.isArray(p.habitChecks) ? p.habitChecks : [],
    createdAt: p.createdAt ?? new Date().toISOString(),
  };
}

/**
 * The athlete profile, stored only in this browser.
 * `profile` is `undefined` until the client has read storage (avoids SSR flashes),
 * then `null` (no profile yet) or the Profile.
 */
export function useProfile() {
  const profile = useSyncExternalStore(subscribeStorage, getSnapshot, getServerSnapshot);

  const save = useCallback((p: Profile) => {
    writeJSON(STORAGE_KEYS.profile, p);
  }, []);

  const update = useCallback((patch: Partial<Profile>) => {
    const current = getSnapshot();
    if (!current) return;
    writeJSON(STORAGE_KEYS.profile, { ...current, ...patch });
  }, []);

  const reset = useCallback(() => clearAllAppData(), []);

  return { profile, loaded: profile !== undefined, save, update, reset };
}
