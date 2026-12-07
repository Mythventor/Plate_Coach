import "server-only";
import { NextResponse } from "next/server";
import { CoachError } from "./ai";
import { clientIp, rateLimit } from "./rateLimit";

export function jsonError(status: number, message: string, code = "error") {
  return NextResponse.json({ error: { code, message } }, { status });
}

/** Returns a 429 response if this caller is over the hourly limit, else null. */
export function checkRateLimit(req: Request) {
  const { ok, retryAfterSec } = rateLimit(clientIp(req));
  if (ok) return null;
  const res = jsonError(429, "Whoa, that's a lot of plates! Take a break and try again later.", "rate_limited");
  res.headers.set("Retry-After", String(retryAfterSec));
  return res;
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export function handleRouteError(route: string, err: unknown) {
  // Log errors only — never request bodies or images.
  const coach = err instanceof CoachError ? err : null;
  console.error(`[${route}]`, coach ? `${coach.code}: ${coach.message}` : err instanceof Error ? err.message : "unknown error");
  if (coach) return jsonError(coach.status, coach.message, coach.code);
  return jsonError(500, "Something went sideways. Try again!", "unknown");
}
