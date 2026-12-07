"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EmptyState({
  emoji = "🍽️",
  title,
  children,
  action,
  className,
}: {
  emoji?: string;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center", className)}>
      <span className="text-5xl" aria-hidden="true">
        {emoji}
      </span>
      <h2 className="font-heading text-xl font-bold">{title}</h2>
      {children && <div className="max-w-md text-muted-foreground">{children}</div>}
      {action}
    </div>
  );
}

export function LoadingState({
  messages = ["Warming up…", "Grabbing a plate…", "Checking with Coach…"],
  interval = 1500,
  visual,
  className,
}: {
  messages?: string[];
  interval?: number;
  visual?: React.ReactNode;
  className?: string;
}) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % messages.length), interval);
    return () => clearInterval(id);
  }, [messages.length, interval]);

  return (
    <div className={cn("flex flex-col items-center gap-5 py-10 text-center", className)} role="status" aria-live="polite">
      {visual ?? <span className="size-10 animate-spin rounded-full border-4 border-muted border-t-primary" aria-hidden="true" />}
      <div className="h-8">
        <AnimatePresence mode="wait">
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="font-heading text-lg font-bold"
          >
            {messages[i]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ErrorState({
  emoji = "🤔",
  title = "Oops, something went sideways",
  message,
  onRetry,
  retryLabel = "Try again",
  className,
}: {
  emoji?: string;
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-10 text-center shadow-sm", className)} role="alert">
      <span className="text-5xl" aria-hidden="true">
        {emoji}
      </span>
      <h2 className="font-heading text-xl font-bold">{title}</h2>
      {message && <p className="max-w-md text-muted-foreground">{message}</p>}
      {onRetry && (
        <Button onClick={onRetry} size="lg" className="mt-2">
          <RotateCcw aria-hidden="true" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
