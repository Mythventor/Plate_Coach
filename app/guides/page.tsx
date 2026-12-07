import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GUIDES } from "@/content/guides";
import { PageHeader } from "@/components/PageHeader";
import { PlateVisual } from "@/components/PlateVisual";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Plate Guides" };

export default function GuidesPage() {
  return (
    <>
      <PageHeader
        title="Plate Guides"
        emoji="🍽️"
        subtitle="Three plates every athlete should know. Pick the one that matches what's next on your schedule."
      />
      <ul className="grid gap-4 md:grid-cols-3">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link
              href={`/guides/${g.urlSlug}`}
              className={cn(
                "group flex h-full flex-col items-center gap-4 rounded-3xl border bg-gradient-to-br p-6 text-center shadow-sm transition-shadow hover:shadow-md",
                g.tone
              )}
            >
              <PlateVisual split={g.plate} size={170} title={`${g.name} plate`} />
              <div>
                <h2 className="font-heading text-2xl font-extrabold">
                  <span aria-hidden="true">{g.emoji} </span>
                  {g.name}
                </h2>
                <p className="font-semibold text-foreground/80">&ldquo;{g.tagline}&rdquo;</p>
                <p className="mt-2 text-sm text-muted-foreground">{g.plateLabel}</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-1 font-semibold text-primary group-hover:underline">
                Open guide <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
