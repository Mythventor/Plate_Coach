import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  subtitle,
  emoji,
  children,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  emoji?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-col gap-3 md:mb-8 md:flex-row md:items-end md:justify-between", className)}>
      <div>
        <h1 className="font-heading text-3xl font-extrabold md:text-4xl">
          {emoji && (
            <span className="mr-2" aria-hidden="true">
              {emoji}
            </span>
          )}
          {title}
        </h1>
        {subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
