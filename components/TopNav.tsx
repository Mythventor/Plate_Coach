"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info, UserRound } from "lucide-react";
import { Logo } from "./Logo";
import { NAV_ITEMS, isActive } from "./nav-items";
import { useProfile } from "@/lib/useProfile";
import { cn } from "@/lib/utils";

export function TopNav() {
  const pathname = usePathname();
  const { profile } = useProfile();
  const initial = profile?.name?.trim()?.[0]?.toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-4 px-4 md:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center gap-2 rounded-xl px-4 text-[15px] font-semibold transition-colors",
                      item.primary
                        ? "bg-orange-strong text-white hover:brightness-110 dark:text-[#1c0a00]"
                        : active
                          ? "bg-secondary text-secondary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/about"
            className={cn(
              "flex size-11 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground",
              pathname === "/about" && "bg-muted text-foreground"
            )}
            aria-label="About Plate Coach"
          >
            <Info className="size-5" aria-hidden="true" />
          </Link>
          <Link
            href={profile ? "/profile" : "/onboarding"}
            className="flex size-11 items-center justify-center rounded-full"
            aria-label={profile ? "Your profile" : "Set up your profile"}
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-secondary font-heading text-sm font-bold text-secondary-foreground ring-2 ring-brand/40">
              {initial ?? <UserRound className="size-4" aria-hidden="true" />}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
