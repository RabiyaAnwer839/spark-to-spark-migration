/**
 * Lightweight browser-side cooldown & burst rate limiter for public writes/RPCs.
 * Note: Client-side throttling complements (never replaces) Supabase RLS & CHECK constraints.
 */
import { readLocal, writeLocal } from './local-store';

const STORAGE_PREFIX = 'wonderloop:rl:';
const memoryBuckets = new Map<string, number[]>();

export interface RateLimitOptions {
  /** Minimum milliseconds required between consecutive actions. */
  minIntervalMs: number;
  /** Maximum allowed actions within a sliding 60-second window. */
  maxPerMinute: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterMs: number;
}

function readBucket(key: string): number[] {
  if (typeof window !== 'undefined') {
    const stored = readLocal<unknown>(STORAGE_PREFIX + key);
    if (Array.isArray(stored)) {
      return stored.filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
    }
    try {
      // Storage is writable and this key is absent (e.g. fresh or cleared in tests)
      if (window.localStorage.getItem(STORAGE_PREFIX + key) === null) {
        memoryBuckets.delete(key);
        return [];
      }
    } catch {
      // Fall through to in-memory fallback if localStorage is blocked
    }
  }
  return memoryBuckets.get(key) ?? [];
}

function saveBucket(key: string, timestamps: number[]) {
  const persisted = typeof window !== 'undefined' ? writeLocal(STORAGE_PREFIX + key, timestamps) : false;
  if (!persisted) {
    memoryBuckets.set(key, timestamps);
  } else {
    memoryBuckets.set(key, timestamps);
  }
}

/** Check and consume a rate-limit token if allowed. */
export function consumeRateLimit(
  key: string,
  opts: RateLimitOptions,
  now = Date.now(),
): RateLimitDecision {
  const cutoff = now - 60_000;
  const recent = readBucket(key).filter((t) => t > cutoff && t <= now + 5_000);
  const last = recent[recent.length - 1];

  if (last !== undefined && now - last < opts.minIntervalMs) {
    return {
      allowed: false,
      retryAfterMs: opts.minIntervalMs - (now - last),
    };
  }

  if (recent.length >= opts.maxPerMinute) {
    const oldest = recent[0]!;
    return {
      allowed: false,
      retryAfterMs: Math.max(1000, oldest + 60_000 - now),
    };
  }

  saveBucket(key, [...recent, now]);
  return { allowed: true, retryAfterMs: 0 };
}

/** Test helper to clear in-memory buckets between tests. */
export function clearRateLimitBuckets() {
  memoryBuckets.clear();
}
