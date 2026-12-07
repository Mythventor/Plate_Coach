import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { GUIDES, getGuideByUrlSlug } from "@/content/guides";
import { GuideDetail } from "@/components/GuideDetail";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.urlSlug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideByUrlSlug(slug);
  return { title: guide ? `${guide.name} Plate` : "Guide" };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuideByUrlSlug(slug);
  if (!guide) notFound();

  return (
    <div className="flex flex-col gap-4">
      <Link href="/guides" className="inline-flex h-11 w-fit items-center gap-1.5 rounded-xl pr-3 font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All guides
      </Link>
      <GuideDetail guide={guide} />
    </div>
  );
}
