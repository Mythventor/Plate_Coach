"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Profile } from "@/lib/types";
import { useProfile } from "@/lib/useProfile";
import { LoadingState } from "./States";

/** Renders children with the profile, or sends the athlete to onboarding if there isn't one. */
export function ProfileGate({ children }: { children: (profile: Profile) => React.ReactNode }) {
  const { profile } = useProfile();
  const router = useRouter();

  useEffect(() => {
    if (profile === null) router.replace("/onboarding");
  }, [profile, router]);

  if (!profile) return <LoadingState messages={["Lacing up…"]} />;
  return <>{children(profile)}</>;
}
