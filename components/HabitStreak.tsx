import { Check } from "lucide-react";
import { currentWeek } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function HabitStreak({ checks, className }: { checks: string[]; className?: string }) {
  const week = currentWeek();
  const set = new Set(checks);
  const doneCount = week.filter((d) => set.has(d.iso)).length;

  return (
    <div className={className}>
      <ol className="grid grid-cols-7 gap-1.5" aria-label={`This week: ${doneCount} of 7 days done`}>
        {week.map((d) => {
          const done = set.has(d.iso);
          return (
            <li key={d.iso} className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "flex aspect-square w-full max-w-11 items-center justify-center rounded-full border-2 transition-colors",
                  done && "border-orange-strong bg-orange-strong text-white dark:text-[#1c0a00]",
                  !done && d.isToday && "border-dashed border-orange-strong",
                  !done && !d.isToday && "border-border",
                  d.isFuture && !done && "opacity-50"
                )}
              >
                {done && <Check className="size-5" strokeWidth={3} aria-hidden="true" />}
                <span className="sr-only">
                  {d.label}
                  {d.isToday ? " (today)" : ""}: {done ? "done" : "not done"}
                </span>
              </span>
              <span className={cn("text-xs font-semibold text-muted-foreground", d.isToday && "text-foreground")} aria-hidden="true">
                {d.label[0]}
                {d.label[1]}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
