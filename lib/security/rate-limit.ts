import { headers } from "next/headers";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";

export async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = hdrs.get("x-real-ip");
  return realIp ? realIp.trim().slice(0, 64) : "unknown";
}

export async function getUserAgent(): Promise<string> {
  const hdrs = await headers();
  return (hdrs.get("user-agent") || "unknown").slice(0, 300);
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

const MAX_MEMORY_ENTRIES = 5000;
const memoryFallback = new Map<string, { count: number; resetAt: number }>();

function consumeMemoryRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): RateLimitResult {
  const nowMs = Date.now();
  const resetAtMs = nowMs + windowSeconds * 1000;

  if (memoryFallback.size >= MAX_MEMORY_ENTRIES) {
    for (const [k, v] of memoryFallback.entries()) {
      if (v.resetAt <= nowMs) memoryFallback.delete(k);
    }
    if (memoryFallback.size >= MAX_MEMORY_ENTRIES) {
      const oldestKey = memoryFallback.keys().next().value;
      if (oldestKey) memoryFallback.delete(oldestKey);
    }
  }

  const current = memoryFallback.get(key);
  if (!current || current.resetAt <= nowMs) {
    memoryFallback.set(key, { count: 1, resetAt: resetAtMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetAt: new Date(resetAtMs),
    };
  }

  current.count += 1;
  return {
    allowed: current.count <= limit,
    remaining: Math.max(0, limit - current.count),
    resetAt: new Date(current.resetAt),
  };
}

export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSeconds * 1000);

  if (!isMongoConfigured()) {
    return consumeMemoryRateLimit(key, limit, windowSeconds);
  }

  try {
    const col = await collections.rateLimits();
    await col.deleteOne({ _id: key, resetAt: { $lte: now } });

    const doc = await col.findOneAndUpdate(
      { _id: key },
      {
        $inc: { count: 1 },
        $setOnInsert: { resetAt },
      },
      { upsert: true, returnDocument: "after" }
    );

    const count = doc?.count ?? 1;
    const effectiveReset = doc?.resetAt ?? resetAt;
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      resetAt: effectiveReset,
    };
  } catch {
    // Fail-closed into bounded in-memory rate limit during transient DB errors
    return consumeMemoryRateLimit(key, limit, windowSeconds);
  }
}
