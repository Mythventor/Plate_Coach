"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ProfileGate } from "@/components/ProfileGate";
import { PageHeader } from "@/components/PageHeader";
import { HabitStreak } from "@/components/HabitStreak";
import { HabitCheckIn } from "@/components/HabitCheckIn";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HABITS, getHabit } from "@/content/habits";
import { useProfile } from "@/lib/useProfile";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

function HabitChooser({ onPick, current }: { onPick: (id: string) => void; current?: string }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2" role="list">
      {HABITS.map((h) => (
        <li key={h.id}>
          <button
            type="button"
            onClick={() => onPick(h.id)}
            aria-pressed={current === h.id}
            className={cn(
              "flex h-full w-full items-start gap-4 rounded-2xl border-2 bg-card p-4 text-left shadow-sm transition-colors hover:border-primary",
              current === h.id && "border-primary bg-secondary"
            )}
          >
            <span className="text-4xl" aria-hidden="true">
              {h.emoji}
            </span>
            <span>
              <span className="block font-heading text-lg leading-snug font-bold">{h.title}</span>
              <span className="mt-1 block text-[15px] text-muted-foreground">{h.why}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function HabitScreen({ profile }: { profile: Profile }) {
  const { update } = useProfile();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const habit = getHabit(profile.habitId);

  function pick(id: string) {
    update({ habitId: id, habitChecks: [] });
    setChoosing(false);
    toast.success("Habit picked! Check in each day you do it. 💪");
  }

  if (!habit || choosing) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={choosing ? "Pick a new habit" : "Choose one habit"}
          emoji="🎯"
          subtitle="Pros build great habits one at a time. Pick one to practice this week."
        >
          {choosing && (
            <Button variant="ghost" onClick={() => setChoosing(false)}>
              Cancel
            </Button>
          )}
        </PageHeader>
        <HabitChooser onPick={pick} current={profile.habitId} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <PageHeader title="My Habit" emoji="🎯" subtitle="Small wins every day add up to big results." />
      <section className="flex flex-col gap-5 rounded-3xl border bg-card p-6 shadow-sm" aria-labelledby="habit-title">
        <div className="flex items-start gap-4">
          <span className="text-5xl" aria-hidden="true">
            {habit.emoji}
          </span>
          <div>
            <h2 id="habit-title" className="font-heading text-2xl font-extrabold">
              {habit.title}
            </h2>
            <p className="mt-1 text-muted-foreground">
              <strong className="text-foreground/80">Why? </strong>
              {habit.why}
            </p>
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-bold tracking-wide text-muted-foreground uppercase">This week</h3>
          <HabitStreak checks={profile.habitChecks} />
        </div>
        <HabitCheckIn profile={profile} />
      </section>

      <Button variant="link" className="self-start" onClick={() => setConfirmOpen(true)}>
        Change habit
      </Button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change your habit?</DialogTitle>
            <DialogDescription>Picking a new habit resets your streak. That&apos;s okay! Every pro starts somewhere.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Keep this one</DialogClose>
            <Button
              onClick={() => {
                setConfirmOpen(false);
                setChoosing(true);
              }}
            >
              Pick a new habit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function HabitPage() {
  return <ProfileGate>{(profile) => <HabitScreen profile={profile} />}</ProfileGate>;
}
