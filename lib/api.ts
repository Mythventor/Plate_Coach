"use client";

import type { AnalyzeResult } from "./schemas";
import type { GuideSlug, Profile, ProfileForAI, Recipe } from "./types";

export function profileForAI(p: Profile): ProfileForAI {
  return { age: p.age, sport: p.sport, allergies: p.allergies, diet: p.diet, dislikes: p.dislikes };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number
  ) {
    super(message);
  }
}

async function post<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError("Can't reach Coach. Check your internet and try again!", "network", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(data?.error?.message ?? "Something went sideways. Try again!", data?.error?.code ?? "error", res.status);
  }
  return data as T;
}

export type AnalyzeResponse = { result: AnalyzeResult; source: "ai" | "mock" | "local" };

export function analyzePhoto(
  args: { imageBase64: string; mediaType: "image/jpeg"; mealType: GuideSlug; profile: ProfileForAI },
  signal?: AbortSignal
) {
  return post<AnalyzeResponse>("/api/analyze", args, signal);
}

export function analyzeFoods(
  args: { foods: { name: string; category?: string; emoji?: string }[]; mealType: GuideSlug; profile: ProfileForAI },
  signal?: AbortSignal
) {
  return post<AnalyzeResponse>("/api/feedback", args, signal);
}

export type CookResponse = { recipe: Recipe; addNextTime: string[]; source: "ai" | "mock" };

export function cookRecipe(
  args: { ingredients: string[]; goal: GuideSlug; timeLimit: "10" | "20" | "30+"; profile: ProfileForAI },
  signal?: AbortSignal
) {
  return post<CookResponse>("/api/cook", args, signal);
}
