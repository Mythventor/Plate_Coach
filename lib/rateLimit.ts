// Simple in-memory rate limit (per server instance). Fine for a prototype demo.
const WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

export function rateLimit(ip: string): { ok: boolean; retryAfterSec: number } {
  const limit = Number(process.env.RATE_LIMIT_PER_HOUR) || 20;
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= limit) {
    hits.set(ip, recent);
    return { ok: false, retryAfterSec: Math.ceil((WINDOW_MS - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(ip, recent);
  // keep the map from growing forever
  if (hits.size > 5000) hits.clear();
  return { ok: true, retryAfterSec: 0 };
}

export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}
