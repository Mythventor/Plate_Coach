import Link from "next/link";
import { EmptyState } from "@/components/States";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <EmptyState emoji="🥅" title="Missed the net!" className="mx-auto max-w-lg">
      <p>We couldn&apos;t find that page.</p>
      <Link href="/" className={buttonVariants({ size: "lg", className: "mt-3" })}>
        Back to start
      </Link>
    </EmptyState>
  );
}
