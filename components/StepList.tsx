"use client";

import { useState } from "react";
import { Check, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function StepList({ steps }: { steps: { text: string; needsAdult?: boolean }[] }) {
  const [done, setDone] = useState<boolean[]>(() => steps.map(() => false));
  const count = done.filter(Boolean).length;

  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
        {count === steps.length ? "All done! Time to eat 🎉" : `${count} of ${steps.length} steps done`}
      </p>
      <ol className="flex flex-col gap-3">
        {steps.map((step, i) => {
          const checked = done[i];
          return (
            <li key={i}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
                className={cn(
                  "flex w-full items-start gap-4 rounded-2xl border bg-card p-4 text-left shadow-sm transition-colors",
                  checked && "border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-950/30"
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl border-2 font-heading text-base font-bold transition-colors",
                    checked ? "border-primary bg-primary text-primary-foreground" : "border-input text-muted-foreground"
                  )}
                  aria-hidden="true"
                >
                  {checked ? <Check className="size-5" strokeWidth={3} /> : i + 1}
                </span>
                <span className="flex-1 pt-1">
                  <span className={cn("block", checked && "text-muted-foreground line-through decoration-2")}>
                    <span className="sr-only">Step {i + 1}: </span>
                    {step.text}
                  </span>
                  {step.needsAdult && (
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[13px] font-semibold text-amber-900 dark:bg-amber-400/15 dark:text-amber-200">
                      <ShieldAlert className="size-3.5" aria-hidden="true" />
                      Ask an adult to help
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
