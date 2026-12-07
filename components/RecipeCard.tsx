import Link from "next/link";
import { Clock, AlertTriangle, ChevronRight } from "lucide-react";
import type { Recipe } from "@/lib/types";
import { allergenLabel } from "@/content/allergens";
import { cn } from "@/lib/utils";

export function recipeTags(recipe: Recipe) {
  const tags: string[] = [];
  if (recipe.diets.includes("vegan")) tags.push("Vegan");
  else if (recipe.diets.includes("vegetarian")) tags.push("Vegetarian");
  if (!recipe.contains.includes("peanuts") && !recipe.contains.includes("tree nuts")) tags.push("Nut-free");
  if (!recipe.contains.includes("dairy")) tags.push("Dairy-free");
  if (!recipe.contains.includes("gluten")) tags.push("Gluten-free");
  if (recipe.isSnack) tags.unshift("Snack");
  return tags;
}

export function RecipeCard({
  recipe,
  warning,
  className,
}: {
  recipe: Recipe;
  warning?: string;
  className?: string;
}) {
  const tags = recipeTags(recipe).slice(0, 3);
  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className={cn(
        "group flex h-full flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md",
        warning && "border-dashed opacity-90",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-secondary text-3xl" aria-hidden="true">
          {recipe.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-base leading-snug font-bold group-hover:underline">{recipe.title}</h3>
          <p className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              {recipe.timeMinutes} min
            </span>
            <span>{recipe.difficulty}</span>
          </p>
        </div>
        <ChevronRight className="mt-1 size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </div>

      {warning ? (
        <p className="flex items-center gap-1.5 rounded-lg bg-amber-100 px-2.5 py-1.5 text-sm font-semibold text-amber-900 dark:bg-amber-400/15 dark:text-amber-200">
          <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
          {warning}. Check the swaps.
        </p>
      ) : (
        <ul className="mt-auto flex flex-wrap gap-1.5" aria-label="Tags">
          {tags.map((t) => (
            <li key={t} className="rounded-full bg-muted px-2.5 py-0.5 text-[13px] font-medium text-muted-foreground">
              {t}
            </li>
          ))}
          {recipe.contains.length > 0 && (
            <li className="sr-only">Contains {recipe.contains.map(allergenLabel).join(", ")}</li>
          )}
        </ul>
      )}
    </Link>
  );
}
