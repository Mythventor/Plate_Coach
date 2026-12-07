"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Clock, Droplet, Ban, Brain } from "lucide-react";
import type { Guide } from "@/content/guides";
import { useProfile } from "@/lib/useProfile";
import { recipesForGuide } from "@/lib/filters";
import { PlateVisual, PlateLegend } from "./PlateVisual";
import { FoodCategoryBadge } from "./FoodCategoryBadge";
import { RecipeCard } from "./RecipeCard";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

export function GuideDetail({ guide }: { guide: Guide }) {
  const { profile } = useProfile();
  const [showAll, setShowAll] = useState(false);
  const [deeperOpen, setDeeperOpen] = useState(false);

  const { fitting, notFitting } = recipesForGuide(guide.slug, profile);
  const visible = showAll ? fitting : fitting.slice(0, 3);
  const hasMore = fitting.length > 3 || notFitting.length > 0;
  const isYounger = !!profile && profile.age <= 12;

  return (
    <div className="flex flex-col gap-8">
      <section className={cn("grid items-center gap-6 rounded-3xl border bg-gradient-to-br p-6 md:grid-cols-[auto_1fr] md:p-8", guide.tone)}>
        <div className="flex flex-col items-center gap-3">
          <PlateVisual split={guide.plate} size={250} showWater title={`${guide.name} goal plate`} />
          <PlateLegend split={guide.plate} />
        </div>
        <div className="flex flex-col gap-4">
          <div>
            <p className="font-heading text-sm font-bold tracking-wide text-foreground/70 uppercase">{guide.tagline}</p>
            <h1 className="font-heading text-4xl font-extrabold md:text-5xl">
              <span aria-hidden="true">{guide.emoji} </span>
              {guide.name} Plate
            </h1>
            <p className="mt-1 font-semibold text-foreground/80">{guide.plateLabel}</p>
          </div>
          <p className="flex gap-2 rounded-2xl bg-card/80 p-4">
            <Clock className="mt-1 size-5 shrink-0 text-brand" aria-hidden="true" />
            <span>
              <strong>When: </strong>
              {guide.when}
            </span>
          </p>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="build-heading" className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 id="build-heading" className="mb-4 font-heading text-xl font-bold">
            Build your plate
          </h2>
          <ul className="flex flex-col gap-4">
            {guide.build.map((b) => (
              <li key={b.text} className="flex flex-col gap-1.5">
                <FoodCategoryBadge category={b.category} className="w-fit" />
                <p>
                  {b.text} <span aria-hidden="true">{b.emojis}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-6">
          <section aria-labelledby="why-heading" className="rounded-2xl bg-secondary p-5 text-secondary-foreground">
            <h2 id="why-heading" className="mb-2 font-heading text-xl font-bold">
              💡 Why it works
            </h2>
            <ul className="flex flex-col gap-2">
              {guide.why.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </section>

          {guide.avoid && (
            <section aria-labelledby="avoid-heading" className="rounded-2xl border border-orange-200 bg-accent p-5 dark:border-orange-900">
              <h2 id="avoid-heading" className="mb-2 flex items-center gap-2 font-heading text-xl font-bold text-accent-foreground">
                <Ban className="size-5" aria-hidden="true" />
                Avoid right before games
              </h2>
              <ul className="flex list-disc flex-col gap-1 pl-5">
                {guide.avoid.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
              <p className="mt-2 text-[15px] text-muted-foreground">These can sit heavy in your stomach while you play.</p>
            </section>
          )}

          <section aria-labelledby="hydration-heading" className="flex gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-900 dark:bg-blue-950/40">
            <Droplet className="mt-1 size-5 shrink-0 text-hydrate" aria-hidden="true" />
            <div>
              <h2 id="hydration-heading" className="font-heading text-lg font-bold">
                Hydration
              </h2>
              <p>{guide.hydration}</p>
            </div>
          </section>
        </div>
      </div>

      {!isYounger && (
        <section className="rounded-2xl border bg-card shadow-sm">
          <h2>
            <button
              type="button"
              aria-expanded={deeperOpen}
              aria-controls="go-deeper"
              onClick={() => setDeeperOpen((o) => !o)}
              className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-5 py-3 text-left font-heading text-lg font-bold"
            >
              <Brain className="size-5 text-brand" aria-hidden="true" />
              <span className="flex-1">Go deeper</span>
              <ChevronDown className={cn("size-5 transition-transform", deeperOpen && "rotate-180")} aria-hidden="true" />
            </button>
          </h2>
          {deeperOpen && (
            <div id="go-deeper" className="flex flex-col gap-3 px-5 pb-5">
              {guide.goDeeper.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          )}
        </section>
      )}

      <section aria-labelledby="recipes-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="recipes-heading" className="font-heading text-2xl font-bold">
              Recipes
            </h2>
            {profile && (profile.allergies.length > 0 || profile.diet !== "none") && (
              <p className="text-sm text-muted-foreground">Picked to fit your food needs.</p>
            )}
          </div>
          {hasMore && (
            <Button variant="outline" onClick={() => setShowAll((s) => !s)} aria-expanded={showAll}>
              {showAll ? "Show fewer" : `Show all (${fitting.length + notFitting.length})`}
            </Button>
          )}
        </div>
        {visible.length === 0 && !showAll ? (
          <p className="rounded-2xl border border-dashed p-6 text-center text-muted-foreground">
            No recipes here fit your food needs yet. Tap <strong>Show all</strong> to see them with swaps, or try{" "}
            <Link href="/cook" className="font-semibold text-primary underline">
              Cook With What I Have
            </Link>
            .
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map(({ recipe }) => (
              <li key={recipe.id}>
                <RecipeCard recipe={recipe} />
              </li>
            ))}
            {showAll &&
              notFitting.map(({ recipe, reasons }) => (
                <li key={recipe.id}>
                  <RecipeCard recipe={recipe} warning={reasons[0]} />
                </li>
              ))}
          </ul>
        )}
      </section>
    </div>
  );
}
