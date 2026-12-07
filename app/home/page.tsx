"use client";

import Link from "next/link";
import { ArrowRight, Camera, Lightbulb, Target } from "lucide-react";
import { ProfileGate } from "@/components/ProfileGate";
import { PlateVisual } from "@/components/PlateVisual";
import { RecipeCard } from "@/components/RecipeCard";
import { HabitStreak } from "@/components/HabitStreak";
import { HabitCheckIn } from "@/components/HabitCheckIn";
import { getGuide } from "@/content/guides";
import { getHabit } from "@/content/habits";
import { tipOfTheDay } from "@/content/tips";
import { sportEmoji } from "@/content/sports";
import { todaysGuide, dayOfYear } from "@/lib/dates";
import { pickRecipe } from "@/lib/filters";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

function Dashboard({ profile }: { profile: Profile }) {
  const seed = dayOfYear();
  const today = todaysGuide(profile);
  const guide = getGuide(today.guide);
  const recipe = pickRecipe(today.guide, profile, seed);
  const habit = getHabit(profile.habitId);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-heading text-3xl font-extrabold md:text-4xl">
          Hey {profile.name || "athlete"}! <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-1 text-lg text-muted-foreground">
          Ready to fuel up for {profile.sport}? <span aria-hidden="true">{sportEmoji(profile.sport)}</span>
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Today's plate */}
        <section aria-labelledby="today-heading" className={cn("flex flex-col gap-4 rounded-3xl border bg-gradient-to-br p-5 shadow-sm", guide.tone)}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="today-heading" className="text-sm font-bold tracking-wide text-foreground/70 uppercase">
                Today&apos;s plate
              </h2>
              <p className="font-heading text-2xl font-extrabold">
                <span aria-hidden="true">{guide.emoji} </span>
                {guide.name}
              </p>
              <p className="text-foreground/80">{today.reason}</p>
            </div>
            <PlateVisual split={guide.plate} size={110} showEmoji={false} title={`${guide.name} plate`} />
          </div>
          <p className="text-[15px]">{guide.plateLabel}</p>
          <Link href={`/guides/${guide.urlSlug}`} className="inline-flex h-11 w-fit items-center gap-1 rounded-xl font-semibold text-primary hover:underline">
            See guide <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>

        {/* Snap */}
        <Link
          href="/snap"
          className="group flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br from-orange-600 to-orange-700 p-6 text-white shadow-md transition-shadow hover:shadow-lg"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-white/20">
            <Camera className="size-8" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-heading text-3xl font-extrabold">Snap My Plate</span>
            <span className="mt-1 block text-lg text-white/90">Take a photo and get tips from Coach.</span>
          </span>
          <span className="inline-flex items-center gap-1 font-bold">
            Let&apos;s go <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </Link>

        {/* Habit */}
        <section aria-labelledby="habit-heading" className="flex flex-col gap-4 rounded-3xl border bg-card p-5 shadow-sm">
          <h2 id="habit-heading" className="flex items-center gap-2 text-sm font-bold tracking-wide text-muted-foreground uppercase">
            <Target className="size-4" aria-hidden="true" />
            My habit
          </h2>
          {habit ? (
            <>
              <p className="font-heading text-xl font-bold">
                <span aria-hidden="true">{habit.emoji} </span>
                {habit.title}
              </p>
              <HabitStreak checks={profile.habitChecks} />
              <HabitCheckIn profile={profile} size="lg" />
            </>
          ) : (
            <Link href="/habit" className="flex min-h-24 items-center justify-between gap-3 rounded-2xl border-2 border-dashed p-4 font-heading text-lg font-bold hover:bg-muted">
              Pick a habit
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          )}
        </section>

        {/* Recipe + tip */}
        <div className="flex flex-col gap-6">
          <section aria-labelledby="try-heading">
            <h2 id="try-heading" className="mb-2 text-sm font-bold tracking-wide text-muted-foreground uppercase">
              🍳 Try this
            </h2>
            {recipe ? (
              <RecipeCard recipe={recipe} />
            ) : (
              <Link href="/cook" className="block rounded-2xl border border-dashed p-5 text-center font-semibold hover:bg-muted">
                Make a recipe with what you have →
              </Link>
            )}
          </section>
          <section aria-labelledby="tip-heading" className="flex gap-3 rounded-2xl bg-secondary p-5 text-secondary-foreground">
            <Lightbulb className="mt-1 size-5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="tip-heading" className="font-heading font-bold">
                Tip of the day
              </h2>
              <p>{tipOfTheDay(profile.sport, seed)}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return <ProfileGate>{(profile) => <Dashboard profile={profile} />}</ProfileGate>;
}
