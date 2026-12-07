"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PartyPopper } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AboutYouFields, FoodNeedsFields, EMPTY_DRAFT, profileFromDraft, type Draft } from "@/components/ProfileFields";
import { useProfile } from "@/lib/useProfile";

/** One short screen: who you are, and what you can't eat. Everything else is optional in Profile. */
export default function OnboardingPage() {
  const router = useRouter();
  const { profile, save } = useProfile();
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const ready = draft.sport !== "" && (draft.sport !== "Other" || draft.otherSport.trim() !== "");

  function finish() {
    const p = profileFromDraft(draft, profile);
    save(p);
    toast.success(`You're all set${p.name ? `, ${p.name}` : ""}! 🎉`);
    router.push("/home");
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <header>
        <h1 className="font-heading text-3xl font-extrabold md:text-4xl">
          <span aria-hidden="true">👋 </span>
          Quick setup
        </h1>
        <p className="mt-1 text-lg text-muted-foreground">Takes 30 seconds. It stays on this device.</p>
      </header>

      <section className="rounded-3xl border bg-card p-5 shadow-sm md:p-8" aria-labelledby="about-heading">
        <h2 id="about-heading" className="mb-5 font-heading text-2xl font-extrabold">
          About you
        </h2>
        <AboutYouFields draft={draft} set={set} />
      </section>

      <section className="rounded-3xl border bg-card p-5 shadow-sm md:p-8" aria-labelledby="food-heading">
        <h2 id="food-heading" className="font-heading text-2xl font-extrabold">
          Anything you can&apos;t eat?
        </h2>
        <p className="mt-1 mb-5 text-muted-foreground">Coach will never suggest these. Skip if none.</p>
        <FoodNeedsFields draft={draft} set={set} showDislikes={false} />
      </section>

      <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border bg-card/95 p-3 shadow-md backdrop-blur">
        <p className="text-sm text-muted-foreground">{ready ? "Looks good!" : "Pick your sport to finish."}</p>
        <Button size="lg" onClick={finish} disabled={!ready}>
          <PartyPopper aria-hidden="true" />
          Let&apos;s go
        </Button>
      </div>
    </div>
  );
}
