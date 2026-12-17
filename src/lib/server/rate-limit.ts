import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getPool } from "./db";

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;

type RateLimitResult = { ok: true } | { ok: false; retryAfterSec: number; response: NextResponse };

function tooMany(retryAfterSec: number): RateLimitResult {
  return {
    ok: false,
    retryAfterSec,
    response: NextResponse.json(
      { error: "Too many requests. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec), "Cache-Control": "no-store" } },
    ),
  };
}

/**
 * Fixed-window limiter shared by every server instance through `rate_limit_counters` (one atomic upsert per call).
 * Serverless instances each have their own memory, so an in-process counter alone can be bypassed by spreading
 * attempts across instances. If the database is unreachable it falls back to the per-instance limiter below
 * rather than blocking everyone. Keys are hashed before storage.
 */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  try {
    const now = Date.now();
    const windowStart = Math.floor(now / windowMs) * windowMs;
    const pool = getPool();
    const result = await pool.query<{ hit_count: number }>(
      `INSERT INTO rate_limit_counters (bucket_key, window_start, hit_count)
       VALUES ($1, to_timestamp($2::double precision / 1000), 1)
       ON CONFLICT (bucket_key, window_start) DO UPDATE SET hit_count = rate_limit_counters.hit_count + 1
       RETURNING hit_count`,
      [createHash("sha256").update(key).digest("hex"), windowStart],
    );
    if (Math.random() < 0.01) {
      void pool.query("DELETE FROM rate_limit_counters WHERE window_start < now() - interval '1 day'").catch(() => {});
    }
    if (result.rows[0].hit_count > limit) return tooMany(Math.max(1, Math.ceil((windowStart + windowMs - now) / 1000)));
    return { ok: true };
  } catch {
    console.error("Shared rate limiter unavailable; using per-instance fallback");
    return checkRateLimitInMemory(key, limit, windowMs);
  }
}

/** Per-instance sliding window (fallback). Caps bucket count to prevent unbounded memory growth. */
export function checkRateLimitInMemory(
  key: string,
  limit: number,
  windowMs: number,
): { ok: true } | { ok: false; retryAfterSec: number; response: NextResponse } {
  const now = Date.now();
  const cutoff = now - windowMs;

  let bucket = buckets.get(key);
  if (!bucket) {
    if (buckets.size >= MAX_BUCKETS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey !== undefined) buckets.delete(oldestKey);
    }
    bucket = { timestamps: [] };
    buckets.set(key, bucket);
  }

  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return {
      ok: false,
      retryAfterSec,
      response: NextResponse.json(
        { error: "Too many requests. Please try again in a few minutes." },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfterSec) },
        },
      ),
    };
  }

  bucket.timestamps.push(now);
  return { ok: true };
}
