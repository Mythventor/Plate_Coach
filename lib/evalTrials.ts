import type { GuideSlug } from "./types";

export type EvalTrial = {
  trial_id: string;
  timestamp: string;
  meal_type: GuideSlug;
  detected_foods: string[];
  confidence: string;
  rating: string;
  foods_correct: "all" | "some" | "none";
  missed: string;
  wrong: string;
  category_correct: "Y" | "N";
  kid_appropriate: "Y" | "N";
  notes: string;
  source: string;
  latency_ms: number;
};

export const CSV_COLUMNS = [
  "trial_id",
  "timestamp",
  "meal_type",
  "detected_foods",
  "confidence",
  "rating",
  "foods_correct",
  "missed",
  "wrong",
  "category_correct",
  "kid_appropriate",
  "notes",
  // extra context columns (not in the original spec), kept last so the spec columns stay in order
  "source",
  "latency_ms",
] as const;

function cell(v: unknown) {
  const s = Array.isArray(v) ? v.join("; ") : String(v ?? "");
  // Neutralize spreadsheet formula injection, then quote.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function trialsToCSV(trials: EvalTrial[]) {
  const rows = trials.map((t) => CSV_COLUMNS.map((c) => cell(t[c])).join(","));
  // BOM so Excel opens UTF-8 (emoji, ½) correctly.
  return "﻿" + [CSV_COLUMNS.join(","), ...rows].join("\r\n") + "\r\n";
}

export function nextTrialId(trials: EvalTrial[]) {
  const max = trials.reduce((m, t) => Math.max(m, Number(t.trial_id.replace(/\D/g, "")) || 0), 0);
  return `T${String(max + 1).padStart(3, "0")}`;
}
