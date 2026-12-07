import { CheckCircle2, Lightbulb, TrendingUp, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS: Record<string, { icon: LucideIcon; ring: string; iconBg: string }> = {
  working: { icon: CheckCircle2, ring: "border-green-200 dark:border-green-900", iconBg: "bg-green-100 text-green-800 dark:bg-green-400/15 dark:text-green-300" },
  levelup: { icon: TrendingUp, ring: "border-orange-200 dark:border-orange-900", iconBg: "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-300" },
  info: { icon: Lightbulb, ring: "border-border", iconBg: "bg-secondary text-secondary-foreground" },
};

export function TipCard({
  tip,
  why,
  variant = "info",
  icon,
  className,
}: {
  tip: string;
  why?: string;
  variant?: "working" | "levelup" | "info";
  icon?: LucideIcon;
  className?: string;
}) {
  const v = VARIANTS[variant];
  const Icon = icon ?? v.icon;
  return (
    <div className={cn("flex gap-3 rounded-2xl border bg-card p-4 shadow-sm", v.ring, className)}>
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", v.iconBg)}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="font-semibold leading-snug">{tip}</p>
        {why && (
          <p className="mt-1 text-[15px] text-muted-foreground">
            <span className="font-semibold text-foreground/80">Why? </span>
            {why}
          </p>
        )}
      </div>
    </div>
  );
}
