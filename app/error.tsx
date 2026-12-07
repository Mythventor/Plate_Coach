"use client";

import { ErrorState } from "@/components/States";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState className="mx-auto max-w-lg" message="Something went sideways on this page." onRetry={reset} />;
}
