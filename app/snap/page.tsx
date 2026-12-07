"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Camera, Droplet, HelpCircle, ImageUp, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { ProfileGate } from "@/components/ProfileGate";
import { PageHeader } from "@/components/PageHeader";
import { Chip, ChipGroup } from "@/components/Chip";
import { PlateVisual, PlateLegend } from "@/components/PlateVisual";
import { TipCard } from "@/components/TipCard";
import { RecipeCard } from "@/components/RecipeCard";
import { FoodEditor } from "@/components/FoodEditor";
import { ErrorState, LoadingState } from "@/components/States";
import { Button, buttonVariants } from "@/components/ui/button";
import { MEAL_TYPES, getGuide } from "@/content/guides";
import { todaysGuide, dayOfYear } from "@/lib/dates";
import { pickRecipe } from "@/lib/filters";
import { prepareImage, ImageError, type PreparedImage } from "@/lib/image";
import { analyzeFoods, analyzePhoto, ApiError, profileForAI } from "@/lib/api";
import type { AnalyzeResult, Food } from "@/lib/schemas";
import type { GuideSlug, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

type Phase = "idle" | "previewing" | "analyzing" | "results" | "error";

const ANALYZE_MESSAGES = ["Scanning your plate…", "Finding the energy foods…", "Spotting the muscle foods…", "Checking with Coach…"];

const NOT_FOOD = {
  emoji: "🔍",
  title: "Hmm, I couldn't find any food",
  message: "Try again with your plate in the middle of the photo!",
};

function Section({ i, children, className, label }: { i: number; children: React.ReactNode; className?: string; label?: string }) {
  return (
    <motion.section
      aria-label={label}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12 * i, duration: 0.35 }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function SnapFlow({ profile }: { profile: Profile }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [mealType, setMealType] = useState<GuideSlug>(() => todaysGuide(profile).guide);
  const [image, setImage] = useState<PreparedImage | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [error, setError] = useState<{ emoji?: string; title?: string; message: string } | null>(null);
  const [updating, setUpdating] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const editAbort = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => editAbort.current?.abort(), []);
  useEffect(() => {
    if (phase === "results") resultsRef.current?.focus();
  }, [phase]);

  async function onFile(file: File | undefined | null) {
    if (!file) return;
    setPreparing(true);
    try {
      const prepared = await prepareImage(file);
      setImage(prepared);
      setPhase("previewing");
    } catch (e) {
      setError({ emoji: "📷", title: "That photo didn't work", message: e instanceof ImageError ? e.message : "Try another photo!" });
      setPhase("error");
    } finally {
      setPreparing(false);
    }
  }

  async function analyze() {
    if (!image) return;
    setPhase("analyzing");
    setError(null);
    try {
      const { result } = await analyzePhoto({ imageBase64: image.base64, mediaType: image.mediaType, mealType, profile: profileForAI(profile) });
      if (!result.isFood || result.foods.length === 0) {
        setError(NOT_FOOD);
        setPhase("error");
        return;
      }
      setResult(result);
      setPhase("results");
    } catch (e) {
      setError({ message: e instanceof ApiError ? e.message : "Something went sideways. Try again!" });
      setPhase("error");
    }
  }

  async function rerunWithFoods(foods: Food[] | { name: string; category?: Food["category"]; emoji?: string }[]) {
    if (!result) return;
    editAbort.current?.abort();
    const ctrl = new AbortController();
    editAbort.current = ctrl;
    // Show the edit right away, then refresh the feedback.
    setResult({ ...result, foods: foods.map((f) => ({ name: f.name, category: f.category ?? "other", emoji: f.emoji ?? "🍽️" })) });
    setUpdating(true);
    try {
      const { result: next } = await analyzeFoods({ foods, mealType, profile: profileForAI(profile) }, ctrl.signal);
      if (ctrl.signal.aborted) return;
      if (!next.isFood || next.foods.length === 0) {
        setResult((r) => (r ? { ...r, foods: [], plateEstimate: { energy: 0, muscle: 0, color: 0 } } : r));
      } else {
        setResult({ ...next, confidence: "high" });
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    } finally {
      if (!ctrl.signal.aborted) setUpdating(false);
    }
  }

  function reset() {
    editAbort.current?.abort();
    setImage(null);
    setResult(null);
    setError(null);
    setUpdating(false);
    setPhase("idle");
  }

  const guide = getGuide(mealType);

  // ─────────── idle ───────────
  if (phase === "idle") {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <PageHeader title="Snap My Plate" emoji="📸" subtitle="Take a photo of your meal and Coach will tell you what's working and how to level it up." />

        <ChipGroup label="What kind of meal is this?" radio>
          {MEAL_TYPES.map((m) => (
            <Chip key={m.slug} mode="radio" emoji={m.emoji} selected={mealType === m.slug} onClick={() => setMealType(m.slug)}>
              {m.label}
            </Chip>
          ))}
        </ChipGroup>

        <label
          htmlFor="camera-input"
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            onFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex min-h-64 cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-3 border-dashed bg-card p-8 text-center transition-colors focus-within:ring-4 focus-within:ring-ring/40 hover:border-orange hover:bg-accent/40",
            dragOver && "border-orange bg-accent/60"
          )}
        >
          {preparing ? (
            <Loader2 className="size-12 animate-spin text-orange" aria-hidden="true" />
          ) : (
            <span className="text-6xl" aria-hidden="true">
              📸
            </span>
          )}
          <span className="font-heading text-2xl font-extrabold">Snap or upload a photo of your meal</span>
          <span className="text-muted-foreground">
            <span className="md:hidden">Tap to open your camera</span>
            <span className="hidden md:inline">Drag a photo here, or click to choose one</span>
          </span>
          <input
            id="camera-input"
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>

        <div className="flex flex-col items-center gap-3">
          <label htmlFor="gallery-input" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "cursor-pointer focus-within:ring-3 focus-within:ring-ring/50")}>
            <ImageUp aria-hidden="true" />
            Choose from my photos
            <input
              id="gallery-input"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          <p className="text-center text-sm text-muted-foreground">
            🙅 Only take pictures of your food — no people, please! Photos are checked and then thrown away, never saved.
          </p>
        </div>
      </div>
    );
  }

  // ─────────── previewing ───────────
  if (phase === "previewing" && image) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-5">
        <PageHeader title="Looking good?" emoji="👀" subtitle={`Coach will check this as a ${guide.name} plate.`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.previewUrl} alt="Your meal photo" className="max-h-[60vh] w-full rounded-3xl border object-contain shadow-md" />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button variant="outline" size="lg" onClick={reset}>
            <Camera aria-hidden="true" />
            Retake
          </Button>
          <Button size="xl" onClick={analyze}>
            <Sparkles aria-hidden="true" />
            Check my plate
          </Button>
        </div>
      </div>
    );
  }

  // ─────────── analyzing ───────────
  if (phase === "analyzing") {
    return (
      <div className="mx-auto max-w-xl">
        <LoadingState
          messages={ANALYZE_MESSAGES}
          interval={1500}
          visual={<PlateVisual split={guide.plate} size={200} pulse title="Checking your plate" />}
        />
      </div>
    );
  }

  // ─────────── error ───────────
  if (phase === "error" || !result) {
    return (
      <div className="mx-auto max-w-xl">
        <ErrorState
          emoji={error?.emoji}
          title={error?.title}
          message={error?.message ?? "Something went sideways. Try again!"}
          onRetry={image && error !== NOT_FOOD ? analyze : reset}
          retryLabel={image && error !== NOT_FOOD ? "Try again" : "Retry"}
        />
        {image && error !== NOT_FOOD && (
          <div className="mt-3 text-center">
            <Button variant="ghost" onClick={reset}>
              Use a different photo
            </Button>
          </div>
        )}
      </div>
    );
  }

  // ─────────── results ───────────
  const recipe = pickRecipe(mealType, profile, dayOfYear());
  const showConfidence = result.confidence !== "high";

  return (
    <div ref={resultsRef} tabIndex={-1} className="mx-auto flex max-w-3xl flex-col gap-6 outline-none" aria-busy={updating}>
      <Section i={0} className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.previewUrl} alt="Your meal photo" className="size-24 shrink-0 rounded-2xl border object-cover shadow-sm" />
        )}
        <div>
          <p className="text-sm font-bold tracking-wide text-muted-foreground uppercase">
            {guide.emoji} {guide.name} check
          </p>
          <h1 className="font-heading text-3xl font-extrabold md:text-4xl" aria-live="polite">
            {result.headline}
          </h1>
        </div>
      </Section>

      <Section i={1} label="What we see" className="rounded-3xl border bg-card p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-heading text-xl font-bold">What we see</h2>
          {updating && (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground" role="status">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Updating Coach&apos;s tips…
            </span>
          )}
        </div>
        {showConfidence && (
          <p className="mb-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            <HelpCircle className="size-4 shrink-0" aria-hidden="true" />
            I wasn&apos;t totally sure about some foods. Tap any that are wrong!
          </p>
        )}
        <FoodEditor
          foods={result.foods}
          disabled={false}
          onRemove={(i) => rerunWithFoods(result.foods.filter((_, j) => j !== i))}
          onAdd={(name) => rerunWithFoods([...result.foods, { name }])}
        />
      </Section>

      <div className={cn("flex flex-col gap-6 transition-opacity", updating && "opacity-60")}>
        <Section i={2} label="Your plate vs. the guide" className="rounded-3xl border bg-card p-5 shadow-sm">
          <h2 className="mb-4 font-heading text-xl font-bold">Your plate vs. the guide</h2>
          <div className="grid grid-cols-2 gap-4">
            <figure className="flex flex-col items-center gap-2">
              <PlateVisual key={JSON.stringify(result.plateEstimate)} split={result.plateEstimate} size={150} title="Your plate" />
              <figcaption className="flex flex-col items-center gap-1">
                <span className="font-heading font-bold">Your plate</span>
                <PlateLegend split={result.plateEstimate} compact className="flex-col items-start gap-y-0.5" />
              </figcaption>
            </figure>
            <figure className="flex flex-col items-center gap-2">
              <PlateVisual split={guide.plate} size={150} title={`${guide.name} goal plate`} />
              <figcaption className="flex flex-col items-center gap-1">
                <span className="font-heading font-bold">Goal plate</span>
                <PlateLegend split={guide.plate} compact className="flex-col items-start gap-y-0.5" />
              </figcaption>
            </figure>
          </div>
        </Section>

        <div className="grid gap-6 md:grid-cols-2">
          <Section i={3} label="What's working">
            <h2 className="mb-3 font-heading text-xl font-bold">✅ What&apos;s working</h2>
            <div className="flex flex-col gap-3">
              {result.working.map((t) => (
                <TipCard key={t.tip} tip={t.tip} why={t.why} variant="working" />
              ))}
            </div>
          </Section>
          <Section i={4} label="Level it up">
            <h2 className="mb-3 font-heading text-xl font-bold">🚀 Level it up</h2>
            <div className="flex flex-col gap-3">
              {result.levelUp.map((t) => (
                <TipCard key={t.tip} tip={t.tip} why={t.why} variant="levelup" />
              ))}
            </div>
          </Section>
        </div>

        {result.hydrationReminder && (
          <Section i={5} className="flex gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/40" label="Hydration">
            <Droplet className="mt-0.5 size-5 shrink-0 text-hydrate" aria-hidden="true" />
            <p>
              <strong>Don&apos;t forget a drink! </strong>
              Water or milk with your meal keeps you cool and quick when you play.
            </p>
          </Section>
        )}

        {recipe && (
          <Section i={6} label="Try next time">
            <h2 className="mb-3 font-heading text-xl font-bold">🍳 Try next time</h2>
            <RecipeCard recipe={recipe} className="max-w-md" />
          </Section>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button size="lg" variant="accent" onClick={reset}>
          <RotateCcw aria-hidden="true" />
          Snap another
        </Button>
        <Link href="/home" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Back home
        </Link>
      </div>
    </div>
  );
}

export default function SnapPage() {
  return <ProfileGate>{(profile) => <SnapFlow profile={profile} />}</ProfileGate>;
}
