"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PlateSplit } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { cn } from "@/lib/utils";

const ORDER = ["energy", "muscle", "color"] as const;
const FILL: Record<(typeof ORDER)[number], string> = {
  energy: "var(--energy)",
  muscle: "var(--muscle)",
  color: "var(--veg)",
};

export function normalizeSplit(split: PlateSplit): PlateSplit {
  const e = Math.max(0, split.energy || 0);
  const m = Math.max(0, split.muscle || 0);
  const c = Math.max(0, split.color || 0);
  const total = e + m + c;
  if (total <= 0) return { energy: 0, muscle: 0, color: 0 };
  return { energy: e / total, muscle: m / total, color: c / total };
}

/** Plain-language amount for a fraction, e.g. 0.5 → "about half". */
export function fractionWords(f: number) {
  if (f < 0.04) return "none";
  if (f < 0.17) return "a little";
  if (f < 0.29) return "about a quarter";
  if (f < 0.42) return "about a third";
  if (f < 0.6) return "about half";
  if (f < 0.8) return "most";
  return "almost all";
}

/** Very short amount for tight spaces, e.g. 0.5 → "½". */
export function fractionSymbol(f: number) {
  if (f < 0.04) return "none";
  if (f < 0.17) return "a bit";
  if (f < 0.29) return "¼";
  if (f < 0.42) return "⅓";
  if (f < 0.6) return "½";
  if (f < 0.8) return "most";
  return "all";
}

export function describeSplit(split: PlateSplit) {
  const s = normalizeSplit(split);
  return ORDER.map((k) => `${fractionWords(s[k])} ${CATEGORY_META[k].short.toLowerCase()} foods`).join(", ");
}

function polar(cx: number, cy: number, r: number, angle: number) {
  // angle 0 = 12 o'clock, clockwise
  const rad = ((angle - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function sectorPath(cx: number, cy: number, r: number, start: number, end: number) {
  const [sx, sy] = polar(cx, cy, r, start);
  const [ex, ey] = polar(cx, cy, r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey} Z`;
}

export function PlateVisual({
  split,
  size = 220,
  showWater = false,
  showEmoji = true,
  pulse = false,
  title = "Plate",
  className,
}: {
  split: PlateSplit;
  size?: number;
  showWater?: boolean;
  showEmoji?: boolean;
  pulse?: boolean;
  title?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const s = normalizeSplit(split);
  const cx = 50;
  const cy = 50;
  const r = 38;
  const width = showWater ? 128 : 100;

  let angle = 0;
  const sectors = ORDER.map((key) => {
    const sweep = s[key] * 360;
    const start = angle;
    angle += sweep;
    return { key, start, end: start + sweep, sweep };
  }).filter((x) => x.sweep > 0.5);

  const label = `${title}: ${describeSplit(s)}${showWater ? ", plus a glass of water" : ""}.`;

  return (
    <motion.div
      className={cn("relative inline-block", className)}
      style={{ width: (size * width) / 100, maxWidth: "100%" }}
      animate={pulse && !reduce ? { scale: [1, 1.04, 1] } : undefined}
      transition={pulse ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" } : undefined}
    >
      <svg viewBox={`0 0 ${width} 100`} role="img" aria-label={label} className="h-auto w-full overflow-visible">
        <title>{label}</title>
        {/* plate rim */}
        <circle cx={cx} cy={cy + 1.5} r={48} fill="black" opacity={0.06} />
        <circle cx={cx} cy={cy} r={48} fill="var(--card)" stroke="var(--border)" strokeWidth={1.2} />
        <circle cx={cx} cy={cy} r={42.5} fill="none" stroke="var(--border)" strokeWidth={0.8} />

        {sectors.length === 0 && (
          <text x={cx} y={cy + 3} textAnchor="middle" fontSize={8} fill="var(--muted-foreground)">
            empty
          </text>
        )}

        {sectors.map((sec, i) => {
          const full = sec.sweep >= 359.5;
          const mid = (sec.start + sec.end) / 2;
          const [lx, ly] = polar(cx, cy, full ? 0 : r * 0.58, mid);
          return (
            <motion.g
              key={sec.key}
              initial={reduce ? false : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.08 * i, type: "spring", stiffness: 200, damping: 18 }}
              style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: "view-box" }}
            >
              {full ? (
                <circle cx={cx} cy={cy} r={r} fill={FILL[sec.key]} />
              ) : (
                <path
                  d={sectorPath(cx, cy, r, sec.start, sec.end)}
                  fill={FILL[sec.key]}
                  stroke="var(--card)"
                  strokeWidth={1.6}
                  strokeLinejoin="round"
                />
              )}
              {showEmoji && sec.sweep >= 40 && (
                <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fontSize={sec.sweep >= 100 ? 13 : 10}>
                  {CATEGORY_META[sec.key].emoji}
                </text>
              )}
            </motion.g>
          );
        })}

        {showWater && (
          <g aria-hidden="true">
            <path d="M104 40 L124 40 L121.5 88 Q121 92 117 92 L111 92 Q107 92 106.5 88 Z" fill="var(--card)" stroke="var(--border)" strokeWidth={1.2} />
            <motion.path
              d="M105.4 54 L122.6 54 L121 87.5 Q120.7 90.5 117 90.5 L111 90.5 Q107.3 90.5 107 87.5 Z"
              fill="var(--hydrate)"
              opacity={0.85}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ delay: 0.35 }}
            />
            <text x={114} y={73} textAnchor="middle" dominantBaseline="central" fontSize={9}>
              💧
            </text>
          </g>
        )}
      </svg>
    </motion.div>
  );
}

export function PlateLegend({ split, compact = false, className }: { split: PlateSplit; compact?: boolean; className?: string }) {
  const s = normalizeSplit(split);
  return (
    <ul className={cn("flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-sm", className)}>
      {ORDER.map((k) => {
        const meta = CATEGORY_META[k];
        const Icon = meta.icon;
        return (
          <li key={k} className="flex items-center gap-1.5 whitespace-nowrap">
            <span className={cn("size-3 rounded-full", meta.dot)} aria-hidden="true" />
            {!compact && <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />}
            <span className="font-semibold">{meta.short}</span>
            <span className="text-muted-foreground">{compact ? fractionSymbol(s[k]) : fractionWords(s[k])}</span>
          </li>
        );
      })}
    </ul>
  );
}
