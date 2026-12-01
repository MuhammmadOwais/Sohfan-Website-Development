import { headers } from "next/headers";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";

export async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return hdrs.get("x-real-ip") || "unknown";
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

const memoryFallback = new Map<string, { count: number; resetAt: number }>();

export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSeconds * 1000);

  if (!isMongoConfigured()) {
    const current = memoryFallback.get(key);
    if (!current || current.resetAt <= now.getTime()) {
      memoryFallback.set(key, { count: 1, resetAt: resetAt.getTime() });
      return { allowed: true, remaining: Math.max(0, limit - 1), resetAt };
    }
    current.count += 1;
    return {
      allowed: current.count <= limit,
      remaining: Math.max(0, limit - current.count),
      resetAt: new Date(current.resetAt),
    };
  }

  try {
    const col = await collections.rateLimits();
    // Delete expired entry if present so window restarts cleanly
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
    return { allowed: true, remaining: 1, resetAt };
  }
}
