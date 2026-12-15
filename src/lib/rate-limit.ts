/**
 * Soft per-instance token bucket. Serverless instances do not share memory, so
 * this dampens bursts on one instance; the Centaur key quota remains the hard
 * limit. Keys are client IPs, kept only in memory.
 */
const CAPACITY = 30;
const WINDOW_MS = 60_000;
const REFILL_PER_MS = CAPACITY / WINDOW_MS;
const MAX_BUCKETS = 5_000;

type Bucket = { tokens: number; updated: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, now = Date.now()): { ok: boolean; retryAfterMs: number } {
  if (buckets.size > MAX_BUCKETS) buckets.clear();
  const bucket = buckets.get(key) ?? { tokens: CAPACITY, updated: now };
  const elapsed = Math.max(0, now - bucket.updated);
  const tokens = Math.min(CAPACITY, bucket.tokens + elapsed * REFILL_PER_MS);
  if (tokens < 1) {
    buckets.set(key, { tokens, updated: now });
    return { ok: false, retryAfterMs: Math.ceil((1 - tokens) / REFILL_PER_MS) };
  }
  buckets.set(key, { tokens: tokens - 1, updated: now });
  return { ok: true, retryAfterMs: 0 };
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

export function resetRateLimits(): void {
  buckets.clear();
}
