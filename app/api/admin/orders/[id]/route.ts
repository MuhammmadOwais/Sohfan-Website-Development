import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { canUpdateOrderStatus } from "@/lib/auth/rbac";
import { orderStatusUpdateSchema } from "@/lib/validation/schemas";
import {
  isValidStatusTransition,
  ORDER_STATUS_LABELS,
} from "@/lib/orders/status";
import { sendOrderLifecycleEmail } from "@/lib/email/service";
import { writeAuditLog } from "@/lib/security/audit";
import { requireSameOrigin } from "@/lib/security/csrf";
import { stripHtml } from "@/lib/utils";
import { logger } from "@/lib/security/logger";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canUpdateOrderStatus(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  const ordersCol = await collections.orders();
  const query = ObjectId.isValid(id)
    ? { $or: [{ _id: id }, { _id: new ObjectId(id) as unknown as string }] }
    : { _id: id };

  const order = await ordersCol.findOne(query);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const json = await req.json().catch(() => null);
  const parsed = orderStatusUpdateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid status payload." },
      { status: 400 }
    );
  }

  if (!isValidStatusTransition(order.status, parsed.data.status)) {
    return NextResponse.json(
      {
        error: `Cannot transition order from ${order.status} to ${parsed.data.status}.`,
      },
      { status: 400 }
    );
  }

  const now = new Date();
  const note = parsed.data.note
    ? stripHtml(parsed.data.note)
    : `Status updated to ${ORDER_STATUS_LABELS[parsed.data.status]}.`;

  const updated = await ordersCol.findOneAndUpdate(
    { _id: order._id },
    {
      $set: { status: parsed.data.status, updatedAt: now },
      $push: {
        trackingEvents: {
          status: parsed.data.status,
          note,
          timestamp: now,
        },
      },
    },
    { returnDocument: "after" }
  );

  await writeAuditLog({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "ORDER_STATUS_CHANGED",
    entityType: "order",
    entityId: String(order._id),
    metadata: {
      orderNumber: order.orderNumber,
      from: order.status,
      to: parsed.data.status,
    },
  });

  if (updated) {
    const orderDoc = { ...updated, _id: String(updated._id) };
    if (parsed.data.status === "OUT_FOR_DELIVERY") {
      sendOrderLifecycleEmail(orderDoc, "OUT_FOR_DELIVERY").catch((err) =>
        logger.error("out_for_delivery_email_err", err)
      );
    } else if (parsed.data.status === "DELIVERED") {
      sendOrderLifecycleEmail(orderDoc, "DELIVERED").catch((err) =>
        logger.error("delivered_email_err", err)
      );
    }
  }

  return NextResponse.json({ ok: true, status: parsed.data.status });
}
