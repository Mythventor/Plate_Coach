import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RECIPES, getRecipe } from "@/content/recipes";
import { getGuide } from "@/content/guides";
import { RecipeView } from "@/components/RecipeView";

export function generateStaticParams() {
  return RECIPES.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: getRecipe(id)?.title ?? "Recipe" };
}

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = getRecipe(id);
  if (!recipe) notFound();
  const guide = getGuide(recipe.guides[0]);

  return (
    <div className="flex flex-col gap-4">
      <Link
        href={`/guides/${guide.urlSlug}`}
        className="inline-flex h-11 w-fit items-center gap-1.5 rounded-xl pr-3 font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {guide.name} guide
      </Link>
      <RecipeView recipe={recipe} />
    </div>
  );
}
