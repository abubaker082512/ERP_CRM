import { NextResponse } from "next/server";

type RateBucket = {
  count: number;
  resetAt: number;
};

const g = globalThis as unknown as {
  __beraxisRateLimits?: Map<string, RateBucket>;
};
if (!g.__beraxisRateLimits) {
  g.__beraxisRateLimits = new Map();
}
const buckets = g.__beraxisRateLimits;

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAfterSec: number } {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    if (buckets.size > 5000) {
      for (const [k, v] of buckets.entries()) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  const resetAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
  if (existing.count > limit) {
    return { allowed: false, remaining: 0, resetAfterSec };
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetAfterSec,
  };
}

export function rateLimitResponse(resetAfterSec: number): NextResponse {
  return NextResponse.json(
    {
      error: "Too many requests. Please slow down and try again shortly.",
      retryAfterSec: resetAfterSec,
    },
    {
      status: 429,
      headers: { "Retry-After": String(resetAfterSec) },
    }
  );
}
