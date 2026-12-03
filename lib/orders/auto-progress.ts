import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { computeTimeBasedOrderProgression } from "./status";
import type { OrderDoc } from "@/types";

/**
 * Advances an active order through time-based tracking milestones
 * when elapsed days reach studio preparation, shipping, or delivery stages.
 * Manual Admin status advances and CANCELLED orders are always respected.
 */
export async function syncOrderTimeProgress(order: OrderDoc): Promise<OrderDoc> {
  if (!isMongoConfigured()) return order;

  const now = new Date();
  const progression = computeTimeBasedOrderProgression(order, now);
  if (!progression.changed) return order;

  const ordersCol = await collections.orders();
  const updatePayload: Record<string, unknown> = {
    $set: {
      status: progression.status,
      updatedAt: now,
    },
  };

  if (progression.newEvents.length > 0) {
    updatePayload.$push = {
      trackingEvents: { $each: progression.newEvents },
    };
  }

  const res = await ordersCol.updateOne(
    { _id: order._id, status: order.status },
    updatePayload
  );

  if (res.modifiedCount === 0) {
    const fresh = await ordersCol.findOne({ _id: order._id });
    return fresh || order;
  }

  return {
    ...order,
    status: progression.status,
    updatedAt: now,
    trackingEvents: [...(order.trackingEvents || []), ...progression.newEvents],
  };
}

export async function syncOrdersListTimeProgress(
  orders: OrderDoc[]
): Promise<OrderDoc[]> {
  if (!isMongoConfigured() || orders.length === 0) return orders;
  return Promise.all(orders.map((order) => syncOrderTimeProgress(order)));
}
