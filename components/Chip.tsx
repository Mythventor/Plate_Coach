"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** A big, tappable toggle chip. Uses aria-pressed (multi) or role=radio (single). */
export function Chip({
  selected,
  onClick,
  children,
  emoji,
  mode = "toggle",
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  emoji?: string;
  mode?: "toggle" | "radio";
  className?: string;
}) {
  const a11y = mode === "radio" ? { role: "radio" as const, "aria-checked": selected } : { "aria-pressed": selected };
  return (
    <button
      type="button"
      onClick={onClick}
      {...a11y}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 py-2 text-[15px] font-semibold transition-colors",
        selected
          ? "border-primary bg-secondary text-secondary-foreground"
          : "border-border bg-card text-foreground hover:border-input hover:bg-muted",
        className
      )}
    >
      {emoji && <span aria-hidden="true">{emoji}</span>}
      {children}
      {selected && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}
    </button>
  );
}

export function ChipGroup({
  label,
  hint,
  children,
  radio = false,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  radio?: boolean;
}) {
  const id = label.replace(/\W+/g, "-").toLowerCase();
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 font-heading text-lg font-bold" id={id}>
        {label}
        {hint && <span className="ml-2 text-sm font-normal text-muted-foreground">{hint}</span>}
      </legend>
      <div className="flex flex-wrap gap-2" role={radio ? "radiogroup" : "group"} aria-labelledby={id}>
        {children}
      </div>
    </fieldset>
  );
}
