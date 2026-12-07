"use client";

import type { Diet, PracticeTime, Profile } from "@/lib/types";
import { SPORTS, DAYS, PRACTICE_TIMES, DIETS } from "@/content/sports";
import { ALLERGENS } from "@/content/allergens";
import { Chip, ChipGroup } from "./Chip";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

export type Draft = {
  name: string;
  age: number;
  sport: string; // a SPORTS name, "Other", or ""
  otherSport: string;
  practiceTime: PracticeTime;
  gameDays: string[];
  allergies: string[]; // known allergen keys
  otherAllergyOn: boolean;
  otherAllergy: string; // comma-separated free text
  diet: Diet;
  dislikes: string;
};

const KNOWN_SPORTS = new Set<string>(SPORTS.map((s) => s.name));
const KNOWN_ALLERGENS = new Set<string>(ALLERGENS.map((a) => a.key));

export const EMPTY_DRAFT: Draft = {
  name: "",
  age: 13,
  sport: "",
  otherSport: "",
  practiceTime: "afterschool",
  gameDays: [],
  allergies: [],
  otherAllergyOn: false,
  otherAllergy: "",
  diet: "none",
  dislikes: "",
};

export function draftFromProfile(p: Profile): Draft {
  const custom = p.allergies.filter((a) => !KNOWN_ALLERGENS.has(a));
  return {
    name: p.name ?? "",
    age: p.age,
    sport: KNOWN_SPORTS.has(p.sport) ? p.sport : "Other",
    otherSport: KNOWN_SPORTS.has(p.sport) ? "" : p.sport,
    practiceTime: p.practiceTime,
    gameDays: p.gameDays,
    allergies: p.allergies.filter((a) => KNOWN_ALLERGENS.has(a)),
    otherAllergyOn: custom.length > 0,
    otherAllergy: custom.join(", "),
    diet: p.diet,
    dislikes: p.dislikes ?? "",
  };
}

export function profileFromDraft(d: Draft, existing?: Profile | null): Profile {
  const custom = d.otherAllergyOn
    ? d.otherAllergy
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    : [];
  const sport = d.sport === "Other" ? d.otherSport.trim() || "Other" : d.sport;
  return {
    name: d.name.trim().slice(0, 30) || undefined,
    age: d.age,
    sport,
    practiceTime: d.practiceTime,
    gameDays: DAYS.filter((day) => d.gameDays.includes(day)),
    allergies: [...d.allergies, ...custom],
    diet: d.diet,
    dislikes: d.dislikes.trim().slice(0, 200) || undefined,
    habitId: existing?.habitId,
    habitChecks: existing?.habitChecks ?? [],
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
}

type StepProps = { draft: Draft; set: (patch: Partial<Draft>) => void };

const AGES = [10, 11, 12, 13, 14, 15, 16, 17];

export function AboutYouFields({ draft, set }: StepProps) {
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name" className="font-heading text-lg font-bold">
          First name or nickname <span className="text-sm font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="name"
          value={draft.name}
          maxLength={30}
          autoComplete="off"
          placeholder="e.g. Jordan"
          onChange={(e) => set({ name: e.target.value })}
          className="max-w-sm"
        />
        <p className="text-sm text-muted-foreground">We only use this to say hi. It stays on this device.</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="age" className="font-heading text-lg font-bold">
          Age
        </Label>
        <select
          id="age"
          value={draft.age}
          onChange={(e) => set({ age: Number(e.target.value) })}
          className="h-11 w-40 rounded-xl border border-input bg-card px-3 text-base"
        >
          {AGES.map((a) => (
            <option key={a} value={a}>
              {a === 17 ? "17+" : a}
            </option>
          ))}
        </select>
      </div>

      <ChipGroup label="Sport" radio>
        {SPORTS.map((s) => (
          <Chip key={s.name} mode="radio" emoji={s.emoji} selected={draft.sport === s.name} onClick={() => set({ sport: s.name })}>
            {s.name}
          </Chip>
        ))}
        <Chip mode="radio" emoji="🏅" selected={draft.sport === "Other"} onClick={() => set({ sport: "Other" })}>
          Other
        </Chip>
      </ChipGroup>
      {draft.sport === "Other" && (
        <div className="-mt-3 flex flex-col gap-2">
          <Label htmlFor="other-sport">What sport do you play?</Label>
          <Input
            id="other-sport"
            value={draft.otherSport}
            maxLength={40}
            placeholder="e.g. Lacrosse"
            onChange={(e) => set({ otherSport: e.target.value })}
            className="max-w-sm"
          />
        </div>
      )}
    </div>
  );
}

export function ScheduleFields({ draft, set }: StepProps) {
  return (
    <div className="flex flex-col gap-7">
      <ChipGroup label="Usual practice time" radio>
        {PRACTICE_TIMES.map((p) => (
          <Chip key={p.value} mode="radio" emoji={p.emoji} selected={draft.practiceTime === p.value} onClick={() => set({ practiceTime: p.value })}>
            {p.label}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label="Game or meet days" hint="(optional: we show the Pre-Game plate on these days)">
        {DAYS.map((d) => {
          const on = draft.gameDays.includes(d);
          return (
            <Chip
              key={d}
              selected={on}
              onClick={() => set({ gameDays: on ? draft.gameDays.filter((x) => x !== d) : [...draft.gameDays, d] })}
            >
              {d}
            </Chip>
          );
        })}
      </ChipGroup>
    </div>
  );
}

export function FoodNeedsFields({ draft, set, showDislikes = true }: StepProps & { showDislikes?: boolean }) {
  return (
    <div className="flex flex-col gap-7">
      <ChipGroup label="Allergies" hint="(pick all that apply)">
        {ALLERGENS.map((a) => {
          const on = draft.allergies.includes(a.key);
          return (
            <Chip
              key={a.key}
              emoji={a.emoji}
              selected={on}
              onClick={() => set({ allergies: on ? draft.allergies.filter((x) => x !== a.key) : [...draft.allergies, a.key] })}
            >
              {a.label}
            </Chip>
          );
        })}
        <Chip emoji="✏️" selected={draft.otherAllergyOn} onClick={() => set({ otherAllergyOn: !draft.otherAllergyOn })}>
          Other
        </Chip>
      </ChipGroup>
      {draft.otherAllergyOn && (
        <div className="-mt-3 flex flex-col gap-2">
          <Label htmlFor="other-allergy">Other allergies (separate with commas)</Label>
          <Input
            id="other-allergy"
            value={draft.otherAllergy}
            maxLength={100}
            placeholder="e.g. kiwi, strawberries"
            onChange={(e) => set({ otherAllergy: e.target.value })}
            className="max-w-sm"
          />
        </div>
      )}

      <ChipGroup label="Diet" radio>
        {DIETS.map((d) => (
          <Chip key={d.value} mode="radio" selected={draft.diet === d.value} onClick={() => set({ diet: d.value })}>
            {d.label}
          </Chip>
        ))}
      </ChipGroup>

      {showDislikes && (
      <div className="flex flex-col gap-2">
        <Label htmlFor="dislikes" className="font-heading text-lg font-bold">
          Foods you don&apos;t like <span className="text-sm font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="dislikes"
          value={draft.dislikes}
          maxLength={200}
          placeholder="e.g. mushrooms, olives"
          onChange={(e) => set({ dislikes: e.target.value })}
          className="max-w-md"
        />
      </div>
      )}
    </div>
  );
}
