import type { Metadata } from "next";
import Link from "next/link";
import { Camera, ChefHat, Lock, Target, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Disclaimer } from "@/components/Disclaimer";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "About" };

const HOW = [
  { icon: BookOpen, title: "Learn the plates", text: "Three simple plates — Pre-Game, Recovery, and Everyday — teach when to eat what, and why." },
  { icon: Camera, title: "Snap a meal", text: "Coach looks at a photo of the food, starts with what's working, and gives one or two ways to level it up." },
  { icon: ChefHat, title: "Cook it yourself", text: "Kids type in what's in the kitchen and get a short recipe, with adult-help flags on stove, oven, and knife steps." },
  { icon: Target, title: "Build one habit", text: "Pick one habit, check in each day, and watch the week fill up." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-10">
      <PageHeader title="About Plate Coach" emoji="🏅" subtitle="A small piece of what pro athletes get from team chefs and dietitians, made for kids." />

      <section aria-labelledby="problem">
        <h2 id="problem" className="mb-2 font-heading text-2xl font-bold">
          The problem
        </h2>
        <p>
          Pro athletes have team chefs and dietitians who plan every meal. Youth athletes ages 10–16 train hard too, but they
          usually figure out food on their own. Plate Coach teaches them how to build a good plate for their sport, gives
          friendly feedback on their meals, and helps them cook simple meals with what they have at home.
        </p>
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="mb-4 font-heading text-2xl font-bold">
          How it works
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {HOW.map((h) => {
            const Icon = h.icon;
            return (
              <li key={h.title} className="flex gap-3 rounded-2xl border bg-card p-4 shadow-sm">
                <Icon className="mt-1 size-6 shrink-0 text-brand" aria-hidden="true" />
                <div>
                  <h3 className="font-heading font-bold">{h.title}</h3>
                  <p className="text-[15px] text-muted-foreground">{h.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="parents" className="rounded-3xl bg-secondary p-6 text-secondary-foreground">
        <h2 id="parents" className="mb-3 font-heading text-2xl font-bold">
          👨‍👩‍👧 For parents & coaches
        </h2>
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>
            <strong>No calories, no weight, no body talk.</strong> Plate Coach focuses on fueling for performance and building
            habits. It never shows calorie counts, weight goals, or comments about bodies.
          </li>
          <li>
            <strong>Teaching, not correcting.</strong> Every tip comes with a short &ldquo;why,&rdquo; written at about a 5th–6th
            grade reading level.
          </li>
          <li>
            <strong>Allergies and diets are respected.</strong> Recipes and suggestions are filtered by the allergies and diet
            set in the profile, with a safety check on every AI answer. Always double-check labels for serious allergies.
          </li>
          <li>
            <strong>Kitchen safety.</strong> Steps that use the stove, oven, or a knife are marked &ldquo;Ask an adult to
            help.&rdquo;
          </li>
        </ul>
      </section>

      <section aria-labelledby="privacy" className="flex gap-4 rounded-3xl border bg-card p-6 shadow-sm">
        <Lock className="mt-1 size-6 shrink-0 text-brand" aria-hidden="true" />
        <div>
          <h2 id="privacy" className="mb-2 font-heading text-2xl font-bold">
            Privacy
          </h2>
          <ul className="flex list-disc flex-col gap-1.5 pl-5">
            <li>No accounts and no logins.</li>
            <li>The profile lives only in this browser, on this device. You can erase it any time from the profile page.</li>
            <li>Meal photos are sent to an AI model to be checked, then thrown away. They are never saved.</li>
            <li>No ads, analytics, or tracking.</li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="disclaimer-heading" className="rounded-2xl border border-dashed p-5">
        <h2 id="disclaimer-heading" className="mb-2 font-heading text-lg font-bold">
          Not medical advice
        </h2>
        <Disclaimer className="text-base" />
      </section>

      <section aria-labelledby="credits" className="text-muted-foreground">
        <h2 id="credits" className="mb-1 font-heading text-lg font-bold text-foreground">
          Credits
        </h2>
        <p>Built by Mengpang Xing for Sports, Technology, and Learning — Northwestern University, Fall 2026.</p>
      </section>

      <Link href="/onboarding" className={buttonVariants({ size: "lg", className: "self-start" })}>
        Get started
      </Link>
    </div>
  );
}
