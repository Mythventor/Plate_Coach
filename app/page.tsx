import Link from "next/link";
import { ArrowRight, BookOpen, Camera, ChefHat, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { HeroPlate } from "@/components/HeroPlate";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: BookOpen,
    emoji: "🍽️",
    title: "Learn your plates",
    text: "Pre-Game, Recovery, and Everyday plates, with simple recipes for each one.",
    href: "/guides",
  },
  {
    icon: Camera,
    emoji: "📸",
    title: "Snap your meal",
    text: "Take a photo of your plate and get friendly tips that explain why.",
    href: "/snap",
  },
  {
    icon: ChefHat,
    emoji: "🍳",
    title: "Cook with what you have",
    text: "Tell Coach what's in your kitchen and get a recipe you can make yourself.",
    href: "/cook",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-14 md:gap-20">
      <section className="grid items-center gap-8 md:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-5">
          <p className="w-fit rounded-full bg-secondary px-3 py-1 text-sm font-bold text-secondary-foreground">
            🏅 For athletes ages 10–16
          </p>
          <h1 className="font-heading text-5xl leading-[1.05] font-extrabold md:text-6xl">
            Eat like a pro.
            <br />
            <span className="text-brand">No chef required.</span>
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Pro athletes have team chefs. You have Plate Coach. Learn how to fuel up for games, recover after practice, and
            cook meals yourself.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/onboarding" className={cn(buttonVariants({ size: "xl" }))}>
              Get Started
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/guides" className={cn(buttonVariants({ size: "xl", variant: "outline" }))}>
              See the Plate Guides
            </Link>
          </div>
        </div>
        <HeroPlate />
      </section>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading" className="sr-only">
          What you can do
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <li key={f.title}>
                <Link
                  href={f.href}
                  className="group flex h-full flex-col gap-3 rounded-3xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-3xl" aria-hidden="true">
                    {f.emoji}
                  </span>
                  <h3 className="flex items-center gap-2 font-heading text-xl font-bold">
                    <Icon className="size-5 text-brand" aria-hidden="true" />
                    {f.title}
                  </h3>
                  <p className="text-muted-foreground">{f.text}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col items-start gap-4 rounded-3xl bg-secondary p-6 text-secondary-foreground md:flex-row md:items-center md:p-8">
        <Users className="size-10 shrink-0" aria-hidden="true" />
        <div className="flex-1">
          <h2 className="font-heading text-2xl font-bold">For parents & coaches</h2>
          <p className="mt-1">
            No accounts, no calorie counting, no body talk. Just simple, kid-friendly lessons about fueling for sport.
            Photos are never saved.
          </p>
        </div>
        <Link href="/about" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "bg-card")}>
          Learn more
        </Link>
      </section>
    </div>
  );
}
