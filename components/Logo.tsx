import Link from "next/link";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
      {/* half energy, quarter muscle, quarter color */}
      <path d="M16 16 L16 4 A12 12 0 0 0 16 28 Z" fill="var(--energy)" />
      <path d="M16 16 L16 28 A12 12 0 0 0 28 16 Z" fill="var(--muscle)" />
      <path d="M16 16 L28 16 A12 12 0 0 0 16 4 Z" fill="var(--veg)" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 rounded-xl py-1 pr-2 font-heading text-lg font-extrabold tracking-tight"
    >
      <LogoMark />
      <span>
        Plate<span className="sr-only"> </span>
        <span className="text-brand">Coach</span>
      </span>
    </Link>
  );
}
