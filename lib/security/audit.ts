import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getClientIp, getUserAgent } from "./rate-limit";
import { logger } from "./logger";
import type { UserRole } from "@/types";

export interface WriteAuditInput {
  actorId: string;
  actorRole: UserRole | "SYSTEM";
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}

const SENSITIVE_META_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "resettoken",
  "secret",
  "apikey",
]);

function scrubMetadata(
  meta?: Record<string, unknown>
): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta)) {
    if (!SENSITIVE_META_KEYS.has(k.toLowerCase())) {
      clean[k] = v;
    }
  }
  return clean;
}

export async function writeAuditLog(input: WriteAuditInput): Promise<void> {
  if (!isMongoConfigured()) return;
  try {
    const [col, ip, userAgent] = await Promise.all([
      collections.auditLogs(),
      getClientIp().catch(() => "unknown"),
      getUserAgent().catch(() => "unknown"),
    ]);

    await col.insertOne({
      actorId: input.actorId,
      actorRole: input.actorRole,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: scrubMetadata(input.metadata),
      ip,
      userAgent,
      createdAt: new Date(),
    });
  } catch (err) {
    logger.error("audit_log_write_failed", err, {
      action: input.action,
      entityType: input.entityType,
    });
  }
}
