"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GUIDES } from "@/content/guides";
import { PlateVisual, PlateLegend } from "./PlateVisual";

/** Landing hero: cycles through the three goal plates. */
export function HeroPlate() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setI((x) => (x + 1) % GUIDES.length), 3200);
    return () => clearInterval(id);
  }, [reduce]);
  const g = GUIDES[i];

  return (
    <div className="relative flex flex-col items-center gap-4 rounded-[2rem] border bg-card p-6 shadow-md">
      <div className="pointer-events-none absolute -top-3 -right-3 rotate-12 rounded-2xl bg-orange-strong px-3 py-1.5 font-heading text-sm font-bold text-white shadow dark:text-[#1c0a00]">
        Coach says: fuel up! ⚡
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={g.slug}
          initial={{ opacity: 0, rotate: -8 }}
          animate={{ opacity: 1, rotate: 0 }}
          exit={{ opacity: 0, rotate: 8 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center gap-3"
        >
          <PlateVisual split={g.plate} size={260} showWater title={`${g.name} plate`} />
          <p className="font-heading text-xl font-extrabold">
            <span aria-hidden="true">{g.emoji} </span>
            {g.name} plate
          </p>
        </motion.div>
      </AnimatePresence>
      <PlateLegend split={g.plate} />
      <div className="flex gap-2" role="group" aria-label="Show a plate">
        {GUIDES.map((x, j) => (
          <button
            key={x.slug}
            aria-pressed={i === j}
            aria-label={`${x.name} plate`}
            onClick={() => setI(j)}
            className="flex size-11 items-center justify-center"
          >
            <span className={`block h-2.5 rounded-full transition-all ${i === j ? "w-7 bg-primary" : "w-2.5 bg-input"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
