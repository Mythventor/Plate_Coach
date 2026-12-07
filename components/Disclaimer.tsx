import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

export const DISCLAIMER_TEXT =
  "Plate Coach gives general tips, not medical advice. Talk to a doctor or dietitian about allergies or health questions.";

export function Disclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 text-sm text-muted-foreground", className)}>
      <HeartPulse className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{DISCLAIMER_TEXT}</span>
    </p>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 border-t pb-28 md:pb-10">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-2 px-4 pt-6 md:flex-row md:items-center md:justify-between md:px-6">
        <Disclaimer />
        <p className="text-sm text-muted-foreground">No accounts. No tracking. Your info stays on this device.</p>
      </div>
    </footer>
  );
}
