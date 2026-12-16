import type { VercelRequest, VercelResponse } from "@vercel/node";

interface Bucket {
  hits: number[];
}

const store = new Map<string, Bucket>();

/**
 * Simple sliding-window in-memory rate limiter for serverless auth routes.
 * Limits bursts on warm instances with zero external dependencies.
 */
export function checkRateLimit(key: string, maxRequests: number, windowMs: number, now = Date.now()): { allowed: boolean; retryAfterSec: number } {
  const cutoff = now - windowMs;
  const bucket = store.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => t > cutoff);

  if (bucket.hits.length >= maxRequests) {
    const oldest = bucket.hits[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, bucket);
    return { allowed: false, retryAfterSec };
  }

  bucket.hits.push(now);
  store.set(key, bucket);
  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimits(): void {
  store.clear();
}

export function clientIp(req: VercelRequest): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) return fwd.split(",")[0].trim();
  if (Array.isArray(fwd) && fwd[0]) return fwd[0].trim();
  return req.socket?.remoteAddress ?? "unknown";
}

/** Enforces rate limit and sends 429 with Retry-After when exceeded. Returns false if blocked. */
export function enforceRateLimit(req: VercelRequest, res: VercelResponse, scope: string, maxRequests = 10, windowMs = 15 * 60 * 1000): boolean {
  const key = `${scope}:${clientIp(req)}`;
  const { allowed, retryAfterSec } = checkRateLimit(key, maxRequests, windowMs);
  if (!allowed) {
    res.setHeader("Retry-After", String(retryAfterSec));
    res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
    return false;
  }
  return true;
}
