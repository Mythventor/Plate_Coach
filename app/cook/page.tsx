"use client";

import { useRef, useState } from "react";
import { AlertTriangle, ChefHat, Plus, RefreshCw, RotateCcw, X } from "lucide-react";
import { ProfileGate } from "@/components/ProfileGate";
import { PageHeader } from "@/components/PageHeader";
import { Chip, ChipGroup } from "@/components/Chip";
import { RecipeView } from "@/components/RecipeView";
import { ErrorState, LoadingState } from "@/components/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MEAL_TYPES } from "@/content/guides";
import { todaysGuide } from "@/lib/dates";
import { textConflict } from "@/lib/filters";
import { cookRecipe, ApiError, profileForAI, type CookResponse } from "@/lib/api";
import type { GuideSlug, Profile } from "@/lib/types";

const QUICK_ADD = ["rice", "pasta", "bread", "eggs", "chicken", "beans", "cheese", "milk", "yogurt", "banana", "apple", "frozen veggies", "peanut butter", "tortillas", "potatoes"];

const TIMES = [
  { value: "10", label: "10 min" },
  { value: "20", label: "20 min" },
  { value: "30+", label: "30+ min" },
] as const;

const COOK_MESSAGES = ["Checking your kitchen…", "Mixing up ideas…", "Asking Coach for a game plan…", "Plating it up…"];

function CookFlow({ profile }: { profile: Profile }) {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [goal, setGoal] = useState<GuideSlug>(() => todaysGuide(profile).guide);
  const [timeLimit, setTimeLimit] = useState<"10" | "20" | "30+">("20");
  const [phase, setPhase] = useState<"form" | "loading" | "result" | "error">("form");
  const [result, setResult] = useState<CookResponse | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function add(raw: string) {
    const items = raw
      .split(",")
      .map((s) => s.trim().toLowerCase().slice(0, 40))
      .filter(Boolean);
    setIngredients((cur) => [...cur, ...items.filter((i) => !cur.includes(i))].slice(0, 25));
  }

  function remove(item: string) {
    setIngredients((cur) => cur.filter((i) => i !== item));
  }

  async function make() {
    setPhase("loading");
    try {
      const res = await cookRecipe({ ingredients, goal, timeLimit, profile: profileForAI(profile) });
      setResult(res);
      setPhase("result");
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went sideways. Try again!");
      setPhase("error");
    }
  }

  function startOver() {
    setIngredients([]);
    setResult(null);
    setPhase("form");
  }

  if (phase === "loading") {
    return <LoadingState messages={COOK_MESSAGES} visual={<span className="animate-bounce text-6xl" aria-hidden="true">🍳</span>} />;
  }

  if (phase === "error") {
    return (
      <div className="mx-auto max-w-xl">
        <ErrorState message={error} onRetry={make} />
        <div className="mt-3 text-center">
          <Button variant="ghost" onClick={() => setPhase("form")}>
            Change ingredients
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "result" && result) {
    return (
      <RecipeView
        recipe={result.recipe}
        generated
        addNextTime={result.addNextTime}
        actions={
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" variant="accent" onClick={make}>
              <RefreshCw aria-hidden="true" />
              Try another
            </Button>
            <Button size="lg" variant="outline" onClick={startOver}>
              <RotateCcw aria-hidden="true" />
              Start over
            </Button>
          </div>
        }
      />
    );
  }

  const conflicts = ingredients.filter((i) => textConflict(i, profile));

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-7">
      <PageHeader title="Cook With What I Have" emoji="🍳" subtitle="Tell Coach what's in your kitchen, and get a simple recipe you can make yourself." />

      <section className="flex flex-col gap-3 rounded-3xl border bg-card p-5 shadow-sm md:p-6" aria-labelledby="ing-label">
        <h2 id="ing-label" className="font-heading text-lg font-bold">
          What do you have?
        </h2>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) add(text);
            setText("");
            inputRef.current?.focus();
          }}
        >
          <label htmlFor="ingredient" className="sr-only">
            Type an ingredient and press Enter
          </label>
          <Input ref={inputRef} id="ingredient" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type an ingredient + Enter" maxLength={80} />
          <Button type="submit" variant="outline" disabled={!text.trim()}>
            <Plus aria-hidden="true" />
            Add
          </Button>
        </form>

        {ingredients.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Your ingredients">
            {ingredients.map((i) => (
              <li key={i} className="flex items-center gap-1 rounded-full bg-secondary py-1 pr-1 pl-3.5 font-semibold text-secondary-foreground">
                {i}
                <button type="button" onClick={() => remove(i)} aria-label={`Remove ${i}`} className="flex size-9 items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10">
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {conflicts.length > 0 && (
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100" role="status">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Coach will skip {conflicts.join(", ")} because of your food needs.
          </p>
        )}

        <div>
          <p className="mb-2 text-sm font-semibold text-muted-foreground">Quick add</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_ADD.filter((q) => !ingredients.includes(q)).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => add(q)}
                className="inline-flex min-h-11 items-center gap-1 rounded-full border-2 border-dashed px-3.5 text-[15px] font-medium hover:border-primary hover:bg-secondary"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                {q}
              </button>
            ))}
          </div>
        </div>
      </section>

      <ChipGroup label="What's it for?" radio>
        {MEAL_TYPES.map((m) => (
          <Chip key={m.slug} mode="radio" emoji={m.emoji} selected={goal === m.slug} onClick={() => setGoal(m.slug)}>
            {m.label}
          </Chip>
        ))}
      </ChipGroup>

      <ChipGroup label="How much time?" radio>
        {TIMES.map((t) => (
          <Chip key={t.value} mode="radio" emoji="⏱️" selected={timeLimit === t.value} onClick={() => setTimeLimit(t.value)}>
            {t.label}
          </Chip>
        ))}
      </ChipGroup>

      <Button size="xl" onClick={make} disabled={ingredients.length === 0} className="w-full sm:w-auto sm:self-start">
        <ChefHat aria-hidden="true" />
        Make me a recipe
      </Button>
      {ingredients.length === 0 && <p className="-mt-4 text-sm text-muted-foreground">Add at least one ingredient to get started.</p>}
    </div>
  );
}

export default function CookPage() {
  return <ProfileGate>{(profile) => <CookFlow profile={profile} />}</ProfileGate>;
}
