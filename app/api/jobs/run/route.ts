import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isMongoConfigured } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { processPendingEmailJobs } from "@/lib/email/service";
import { syncOrdersListTimeProgress } from "@/lib/orders/auto-progress";

function verifyCronSecret(authHeader: string | null): boolean {
  const expected = process.env.CRON_SECRET?.trim();
  if (!expected || !authHeader) return false;
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  if (!verifyCronSecret(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ ok: true, skipped: "db_not_configured" });
  }

  const emailResult = await processPendingEmailJobs(30);

  // Advance active orders through day-based tracking milestones
  const ordersCol = await collections.orders();
  const activeOrders = await ordersCol
    .find({ status: { $nin: ["DELIVERED", "CANCELLED"] } })
    .limit(100)
    .toArray();
  const syncedOrders = await syncOrdersListTimeProgress(activeOrders);
  const progressedOrdersCount = syncedOrders.filter(
    (updated, idx) => updated.status !== activeOrders[idx]?.status
  ).length;

  // Clean up expired admin invitations older than 14 days
  const invCol = await collections.adminInvitations();
  const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const expiredInv = await invCol.deleteMany({
    acceptedAt: null,
    expiresAt: { $lte: cutoff },
  });

  return NextResponse.json({
    ok: true,
    emailJobs: emailResult,
    progressedOrdersCount,
    cleanedInvitations: expiredInv.deletedCount,
  });
}
