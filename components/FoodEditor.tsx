"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { Food } from "@/lib/schemas";
import { FoodCategoryBadge } from "./FoodCategoryBadge";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

export function FoodEditor({
  foods,
  onRemove,
  onAdd,
  disabled,
}: {
  foods: Food[];
  onRemove: (index: number) => void;
  onAdd: (name: string) => void;
  disabled?: boolean;
}) {
  const [text, setText] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const name = text.trim();
    if (!name) return;
    onAdd(name.slice(0, 60));
    setText("");
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap gap-2" aria-label="Foods on your plate">
        {foods.map((f, i) => (
          <li key={`${f.name}-${i}`} className="flex items-center gap-2 rounded-2xl border bg-card py-1.5 pr-1 pl-3 shadow-sm">
            <span className="text-xl" aria-hidden="true">
              {f.emoji}
            </span>
            <span className="flex flex-col">
              <span className="leading-tight font-semibold">{f.name}</span>
              <FoodCategoryBadge category={f.category} short className="mt-0.5 w-fit text-xs" />
            </span>
            <button
              type="button"
              onClick={() => onRemove(i)}
              disabled={disabled}
              aria-label={`Remove ${f.name}`}
              className="flex size-11 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </li>
        ))}
        {foods.length === 0 && <li className="text-muted-foreground">No foods yet. Add what&apos;s on your plate below.</li>}
      </ul>
      <form onSubmit={submit} className="flex max-w-md gap-2">
        <label htmlFor="add-food" className="sr-only">
          Add a food we missed
        </label>
        <Input id="add-food" value={text} onChange={(e) => setText(e.target.value)} placeholder="+ Add a food we missed" maxLength={60} disabled={disabled} />
        <Button type="submit" variant="outline" disabled={disabled || !text.trim()}>
          <Plus aria-hidden="true" />
          Add
        </Button>
      </form>
    </div>
  );
}
