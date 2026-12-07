import { CATEGORY_META, type BadgeCategory } from "@/lib/categories";
import { cn } from "@/lib/utils";

export function FoodCategoryBadge({
  category,
  short = false,
  className,
}: {
  category: BadgeCategory;
  short?: boolean;
  className?: string;
}) {
  const meta = CATEGORY_META[category];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold whitespace-nowrap ring-1 ring-inset",
        meta.pill,
        className
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {short ? meta.short : meta.label}
    </span>
  );
}
