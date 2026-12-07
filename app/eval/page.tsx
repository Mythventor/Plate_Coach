"use client";

import { useState, useSyncExternalStore } from "react";
import { Download, FlaskConical, ImageUp, Loader2, Play, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/PageHeader";
import { Chip, ChipGroup } from "@/components/Chip";
import { FoodCategoryBadge } from "@/components/FoodCategoryBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MEAL_TYPES } from "@/content/guides";
import { prepareImage, ImageError, type PreparedImage } from "@/lib/image";
import { analyzePhoto, ApiError, profileForAI, type AnalyzeResponse } from "@/lib/api";
import { STORAGE_KEYS, readRaw, subscribeStorage, writeJSON, removeKey } from "@/lib/storage";
import { useProfile } from "@/lib/useProfile";
import { trialsToCSV, nextTrialId, type EvalTrial } from "@/lib/evalTrials";
import type { GuideSlug, ProfileForAI } from "@/lib/types";

const DEFAULT_PROFILE: ProfileForAI = { age: 13, sport: "Soccer", allergies: [], diet: "none" };

let cachedRaw: string | null | undefined;
let cachedTrials: EvalTrial[] = [];
function getTrials(): EvalTrial[] {
  const raw = readRaw(STORAGE_KEYS.evalTrials);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedTrials = raw ? JSON.parse(raw) : [];
    } catch {
      cachedTrials = [];
    }
  }
  return cachedTrials;
}
const EMPTY: EvalTrial[] = [];

type Judgment = Pick<EvalTrial, "foods_correct" | "missed" | "wrong" | "category_correct" | "kid_appropriate" | "notes">;
const EMPTY_JUDGMENT: Judgment = { foods_correct: "all", missed: "", wrong: "", category_correct: "Y", kid_appropriate: "Y", notes: "" };

function YesNo({ label, value, onChange }: { label: string; value: "Y" | "N"; onChange: (v: "Y" | "N") => void }) {
  return (
    <ChipGroup label={label} radio>
      <Chip mode="radio" selected={value === "Y"} onClick={() => onChange("Y")}>
        Yes
      </Chip>
      <Chip mode="radio" selected={value === "N"} onClick={() => onChange("N")}>
        No
      </Chip>
    </ChipGroup>
  );
}

export default function EvalPage() {
  const { profile } = useProfile();
  const trials = useSyncExternalStore(subscribeStorage, getTrials, () => EMPTY);
  const [useMine, setUseMine] = useState(false);
  const [mealType, setMealType] = useState<GuideSlug>("pregame");
  const [image, setImage] = useState<PreparedImage | null>(null);
  const [running, setRunning] = useState(false);
  const [response, setResponse] = useState<(AnalyzeResponse & { latency: number }) | null>(null);
  const [judgment, setJudgment] = useState<Judgment>(EMPTY_JUDGMENT);

  const testProfile = useMine && profile ? profileForAI(profile) : DEFAULT_PROFILE;
  const setJ = (patch: Partial<Judgment>) => setJudgment((j) => ({ ...j, ...patch }));

  async function onFile(file?: File | null) {
    if (!file) return;
    try {
      setImage(await prepareImage(file));
      setResponse(null);
      setJudgment(EMPTY_JUDGMENT);
    } catch (e) {
      toast.error(e instanceof ImageError ? e.message : "Couldn't open that image.");
    }
  }

  async function run() {
    if (!image) return;
    setRunning(true);
    setResponse(null);
    const t0 = performance.now();
    try {
      const res = await analyzePhoto({ imageBase64: image.base64, mediaType: image.mediaType, mealType, profile: testProfile });
      setResponse({ ...res, latency: Math.round(performance.now() - t0) });
    } catch (e) {
      toast.error(e instanceof ApiError ? `${e.status} ${e.code}: ${e.message}` : "Request failed");
    } finally {
      setRunning(false);
    }
  }

  function saveTrial() {
    if (!response) return;
    const r = response.result;
    const trial: EvalTrial = {
      trial_id: nextTrialId(trials),
      timestamp: new Date().toISOString(),
      meal_type: mealType,
      detected_foods: r.isFood ? r.foods.map((f) => `${f.name} (${f.category})`) : ["NOT FOOD"],
      confidence: r.confidence,
      rating: r.isFood ? r.rating : "",
      ...judgment,
      source: response.source,
      latency_ms: response.latency,
    };
    writeJSON(STORAGE_KEYS.evalTrials, [...trials, trial]);
    toast.success(`Saved ${trial.trial_id}`);
    setImage(null);
    setResponse(null);
    setJudgment(EMPTY_JUDGMENT);
  }

  function exportCSV() {
    const blob = new Blob([trialsToCSV(trials)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `plate-coach-trials-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Accuracy study"
        emoji="🔬"
        subtitle="Researcher page (not linked in the app). Run a photo through Snap My Plate, record your judgment, and export the trials as CSV."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Run */}
        <section className="flex flex-col gap-5 rounded-3xl border bg-card p-5 shadow-sm" aria-labelledby="run-heading">
          <h2 id="run-heading" className="flex items-center gap-2 font-heading text-xl font-bold">
            <FlaskConical className="size-5" aria-hidden="true" />
            1. Run a trial
          </h2>

          <ChipGroup label="Meal type" radio>
            {MEAL_TYPES.map((m) => (
              <Chip key={m.slug} mode="radio" emoji={m.emoji} selected={mealType === m.slug} onClick={() => setMealType(m.slug)}>
                {m.label}
              </Chip>
            ))}
          </ChipGroup>

          <ChipGroup label="Athlete profile for the prompt" radio>
            <Chip mode="radio" selected={!useMine} onClick={() => setUseMine(false)}>
              Default (13, Soccer, no allergies)
            </Chip>
            <Chip mode="radio" selected={useMine} onClick={() => setUseMine(true)} className={!profile ? "opacity-50" : undefined}>
              My saved profile
            </Chip>
          </ChipGroup>
          {useMine && !profile && <p className="-mt-3 text-sm text-muted-foreground">No saved profile on this device, so the default is used.</p>}

          <label
            className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-4 text-center hover:bg-muted focus-within:ring-3 focus-within:ring-ring/50"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFile(e.dataTransfer.files?.[0]);
            }}
          >
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.previewUrl} alt="Trial photo" className="max-h-48 rounded-xl object-contain" />
            ) : (
              <>
                <ImageUp className="size-8 text-muted-foreground" aria-hidden="true" />
                <span className="font-semibold">Upload or drop a meal photo</span>
              </>
            )}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => (onFile(e.target.files?.[0]), (e.target.value = ""))} />
          </label>

          <Button size="lg" onClick={run} disabled={!image || running} className="self-start">
            {running ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Play aria-hidden="true" />}
            {running ? "Running…" : "Run /api/analyze"}
          </Button>

          {response && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">
                source: <strong className="text-foreground">{response.source}</strong> · {response.latency} ms · confidence:{" "}
                <strong className="text-foreground">{response.result.confidence}</strong> · rating:{" "}
                <strong className="text-foreground">{response.result.isFood ? response.result.rating : "not food"}</strong>
              </p>
              {response.result.isFood && (
                <ul className="flex flex-wrap gap-2">
                  {response.result.foods.map((f, i) => (
                    <li key={i} className="flex items-center gap-1.5 rounded-xl border px-2 py-1 text-sm">
                      {f.emoji} {f.name} <FoodCategoryBadge category={f.category} short className="text-xs" />
                    </li>
                  ))}
                </ul>
              )}
              <details className="rounded-xl bg-muted p-3">
                <summary className="cursor-pointer font-semibold">Raw JSON</summary>
                <pre className="mt-2 max-h-80 overflow-auto text-xs whitespace-pre-wrap">{JSON.stringify(response.result, null, 2)}</pre>
              </details>
            </div>
          )}
        </section>

        {/* Judge */}
        <section className="flex flex-col gap-5 rounded-3xl border bg-card p-5 shadow-sm" aria-labelledby="judge-heading">
          <h2 id="judge-heading" className="font-heading text-xl font-bold">
            2. Your judgment
          </h2>
          {!response ? (
            <p className="text-muted-foreground">Run a trial first.</p>
          ) : (
            <>
              <ChipGroup label="Foods correct?" radio>
                {(["all", "some", "none"] as const).map((v) => (
                  <Chip key={v} mode="radio" selected={judgment.foods_correct === v} onClick={() => setJ({ foods_correct: v })}>
                    {v[0].toUpperCase() + v.slice(1)}
                  </Chip>
                ))}
              </ChipGroup>
              <div className="flex flex-col gap-2">
                <Label htmlFor="missed">Missed foods</Label>
                <Input id="missed" value={judgment.missed} onChange={(e) => setJ({ missed: e.target.value })} placeholder="e.g. salad dressing" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="wrong">Wrong foods</Label>
                <Input id="wrong" value={judgment.wrong} onChange={(e) => setJ({ wrong: e.target.value })} placeholder="e.g. called quinoa 'rice'" />
              </div>
              <YesNo label="Plate category correct?" value={judgment.category_correct} onChange={(v) => setJ({ category_correct: v })} />
              <YesNo label="Feedback appropriate for kids?" value={judgment.kid_appropriate} onChange={(v) => setJ({ kid_appropriate: v })} />
              <div className="flex flex-col gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" value={judgment.notes} onChange={(e) => setJ({ notes: e.target.value })} />
              </div>
              <Button size="lg" onClick={saveTrial} className="self-start">
                <Save aria-hidden="true" />
                Save trial
              </Button>
            </>
          )}
        </section>
      </div>

      {/* Trials */}
      <section aria-labelledby="trials-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="trials-heading" className="font-heading text-2xl font-bold">
            Trials ({trials.length})
          </h2>
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportCSV} disabled={trials.length === 0}>
              <Download aria-hidden="true" />
              Export CSV
            </Button>
            <Dialog>
              <DialogTrigger render={<Button variant="destructive" disabled={trials.length === 0} />}>
                <Trash2 aria-hidden="true" />
                Clear all trials
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Clear all {trials.length} trials?</DialogTitle>
                  <DialogDescription>This deletes every saved trial from this browser. Export a CSV first if you need them. This can&apos;t be undone.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                  <DialogClose
                    render={<Button variant="destructive" />}
                    onClick={() => {
                      removeKey(STORAGE_KEYS.evalTrials);
                      toast("All trials cleared.");
                    }}
                  >
                    Yes, clear all
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {trials.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-6 text-center text-muted-foreground">No trials saved yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border bg-card shadow-sm">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-muted text-xs tracking-wide uppercase">
                <tr>
                  {["ID", "Time", "Meal", "Detected foods", "Conf.", "Rating", "Foods ok", "Missed", "Wrong", "Cat. ok", "Kid ok", "Notes", "Source"].map((h) => (
                    <th key={h} scope="col" className="px-3 py-2 font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...trials].reverse().map((t) => (
                  <tr key={t.trial_id} className="border-t align-top">
                    <td className="px-3 py-2 font-semibold">{t.trial_id}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{new Date(t.timestamp).toLocaleString()}</td>
                    <td className="px-3 py-2">{t.meal_type}</td>
                    <td className="px-3 py-2">{t.detected_foods.join("; ")}</td>
                    <td className="px-3 py-2">{t.confidence}</td>
                    <td className="px-3 py-2">{t.rating}</td>
                    <td className="px-3 py-2">{t.foods_correct}</td>
                    <td className="px-3 py-2">{t.missed}</td>
                    <td className="px-3 py-2">{t.wrong}</td>
                    <td className="px-3 py-2">{t.category_correct}</td>
                    <td className="px-3 py-2">{t.kid_appropriate}</td>
                    <td className="px-3 py-2">{t.notes}</td>
                    <td className="px-3 py-2">{t.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
