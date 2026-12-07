"use client";

import { useCallback, useState } from "react";
import { CheckCircle2, Undo2 } from "lucide-react";
import type { Profile } from "@/lib/types";
import { useProfile } from "@/lib/useProfile";
import { checkInToday, undoToday } from "@/lib/habit";
import { localISODate, streakLength } from "@/lib/dates";
import { Button } from "./ui/button";
import { Confetti } from "./Confetti";
import { cn } from "@/lib/utils";

export function HabitCheckIn({ profile, size = "xl" }: { profile: Profile; size?: "lg" | "xl" }) {
  const { update } = useProfile();
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const doneToday = profile.habitChecks.includes(localISODate());
  const streak = streakLength(profile.habitChecks);
  const clear = useCallback(() => setCelebrate(null), []);

  function onCheck() {
    const s = checkInToday(profile, update);
    if (s === 3) setCelebrate("3-day streak! 🔥");
    if (s === 7) setCelebrate("7-day streak! 🏆");
  }

  return (
    <div className="flex flex-col gap-2">
      {doneToday ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className={cn("flex items-center gap-2 font-heading font-bold text-primary", size === "xl" ? "text-xl" : "text-lg")}>
            <CheckCircle2 className="size-6" aria-hidden="true" />
            Done for today!
          </p>
          <Button variant="ghost" size="sm" onClick={() => undoToday(profile, update)}>
            <Undo2 aria-hidden="true" />
            Undo
          </Button>
        </div>
      ) : (
        <Button size={size} variant="accent" onClick={onCheck} className="w-full sm:w-auto">
          I did it today ✓
        </Button>
      )}
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {streak > 0 ? `🔥 ${streak}-day streak` : "Start your streak today!"}
      </p>
      <Confetti show={!!celebrate} onDone={clear} message={celebrate ?? ""} />
    </div>
  );
}
