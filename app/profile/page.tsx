"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ProfileGate } from "@/components/ProfileGate";
import { PageHeader } from "@/components/PageHeader";
import { AboutYouFields, ScheduleFields, FoodNeedsFields, draftFromProfile, profileFromDraft, type Draft } from "@/components/ProfileFields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useProfile } from "@/lib/useProfile";
import type { Profile } from "@/lib/types";

function ProfileEditor({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { save, reset } = useProfile();
  const [draft, setDraft] = useState<Draft>(() => draftFromProfile(profile));
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const valid = draft.sport !== "" && (draft.sport !== "Other" || draft.otherSport.trim() !== "");

  function onSave() {
    save(profileFromDraft(draft, profile));
    toast.success("Profile saved! 💾");
  }

  function onReset() {
    reset();
    toast("Everything was cleared from this device.");
    router.push("/");
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <PageHeader title="Your profile" emoji="🧢" subtitle="Saved only on this device. Change anything, then tap Save." />
      {[
        { title: "About you", body: <AboutYouFields draft={draft} set={set} /> },
        { title: "Food needs", body: <FoodNeedsFields draft={draft} set={set} /> },
        { title: "Your schedule (optional)", body: <ScheduleFields draft={draft} set={set} /> },
      ].map((s) => (
        <section key={s.title} className="rounded-3xl border bg-card p-5 shadow-sm md:p-8" aria-label={s.title}>
          <h2 className="mb-5 font-heading text-2xl font-extrabold">{s.title}</h2>
          {s.body}
        </section>
      ))}

      <div className="sticky bottom-20 z-10 flex justify-end rounded-2xl border bg-card/95 p-3 shadow-md backdrop-blur md:bottom-4">
        <Button size="lg" onClick={onSave} disabled={!valid}>
          <Save aria-hidden="true" />
          Save changes
        </Button>
      </div>

      <section className="rounded-3xl border border-destructive/30 p-5 md:p-8" aria-labelledby="danger-heading">
        <h2 id="danger-heading" className="font-heading text-xl font-bold">
          Start fresh
        </h2>
        <p className="mt-1 mb-4 text-muted-foreground">This clears your profile, habit streak, and everything Plate Coach saved on this device.</p>
        <Dialog>
          <DialogTrigger render={<Button variant="destructive" size="lg" />}>
            <Trash2 aria-hidden="true" />
            Reset everything
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset everything?</DialogTitle>
              <DialogDescription>Your profile and habit streak will be deleted from this device. This can&apos;t be undone.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Keep my stuff</DialogClose>
              <Button variant="destructive" onClick={onReset}>
                Yes, reset
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return <ProfileGate>{(profile) => <ProfileEditor profile={profile} />}</ProfileGate>;
}
