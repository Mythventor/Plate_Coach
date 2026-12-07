"use client";

import { useEffect, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

const COLORS = ["#16a34a", "#f97316", "#eab308", "#ef4444", "#3b82f6", "#22c55e"];

/** Lightweight confetti burst. Shows a static banner instead when reduced motion is on. */
export function Confetti({ show, onDone, message }: { show: boolean; onDone: () => void; message: string }) {
  const reduce = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.3,
        rotate: Math.random() * 720 - 360,
        color: COLORS[i % COLORS.length],
        size: 6 + Math.random() * 8,
        drift: Math.random() * 30 - 15,
      })),
    // regenerate per burst
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [show]
  );

  useEffect(() => {
    if (!show) return;
    const id = setTimeout(onDone, reduce ? 3500 : 2800);
    return () => clearTimeout(id);
  }, [show, onDone, reduce]);

  if (!show) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-live="polite">
      <div className="absolute inset-x-0 top-24 flex justify-center">
        <motion.p
          initial={reduce ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-2xl bg-card px-6 py-3 font-heading text-2xl font-extrabold shadow-lg ring-2 ring-orange"
        >
          {message}
        </motion.p>
      </div>
      {!reduce &&
        pieces.map((p) => (
          <motion.span
            key={p.id}
            className="absolute top-0 block rounded-sm"
            style={{ left: `${p.x}%`, width: p.size, height: p.size * 0.5, background: p.color }}
            initial={{ y: -20, opacity: 1, rotate: 0 }}
            animate={{ y: "105vh", x: p.drift * 4, rotate: p.rotate, opacity: [1, 1, 0.8] }}
            transition={{ duration: 2.2 + Math.random(), delay: p.delay, ease: "easeIn" }}
          />
        ))}
    </div>
  );
}
