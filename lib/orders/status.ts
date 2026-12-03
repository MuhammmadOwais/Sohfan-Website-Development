import type { OrderDoc, OrderStatus, TrackingEvent } from "@/types";

export const ORDER_TIMELINE_STEPS: OrderStatus[] = [
  "PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PLACED: "Order Placed",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const TIME_PROGRESSION_MILESTONES: Array<{
  status: OrderStatus;
  fraction: number;
  note: string;
}> = [
  {
    status: "CONFIRMED",
    fraction: 0.05,
    note: "Order verified and scheduled at SOHFAN Chesterfield studio.",
  },
  {
    status: "PROCESSING",
    fraction: 0.25,
    note: "Pieces inspected, wrapped, and packed for courier dispatch.",
  },
  {
    status: "SHIPPED",
    fraction: 0.5,
    note: "Dispatched from studio and in transit with regional courier.",
  },
  {
    status: "OUT_FOR_DELIVERY",
    fraction: 0.8,
    note: "Parcel arrived locally and is out for Cash on Delivery handoff.",
  },
  {
    status: "DELIVERED",
    fraction: 1.0,
    note: "Delivered to recipient address via Cash on Delivery.",
  },
];

export function isValidStatusTransition(
  current: OrderStatus,
  next: OrderStatus
): boolean {
  if (current === next) return false;
  return VALID_TRANSITIONS[current].includes(next);
}

export function getAllowedNextStatuses(current: OrderStatus): OrderStatus[] {
  return VALID_TRANSITIONS[current];
}

export function computeTimeBasedOrderProgression(
  order: Pick<
    OrderDoc,
    "status" | "createdAt" | "estimatedDeliveryDate" | "trackingEvents"
  >,
  now: Date = new Date()
): {
  changed: boolean;
  status: OrderStatus;
  newEvents: TrackingEvent[];
} {
  if (order.status === "CANCELLED" || order.status === "DELIVERED") {
    return { changed: false, status: order.status, newEvents: [] };
  }

  const createdMs = new Date(order.createdAt).getTime();
  const estMs = new Date(order.estimatedDeliveryDate).getTime();
  const nowMs = now.getTime();

  // Guard against invalid timestamps; fallback to 4-day delivery window
  const totalSpanMs =
    Number.isFinite(estMs) && estMs > createdMs
      ? Math.max(24 * 60 * 60 * 1000, estMs - createdMs)
      : 4 * 24 * 60 * 60 * 1000;

  let currentStatus: OrderStatus = order.status;
  let currentStepIdx = ORDER_TIMELINE_STEPS.indexOf(currentStatus);
  const existingStatuses = new Set(
    (order.trackingEvents || []).map((ev) => ev.status)
  );
  const newEvents: TrackingEvent[] = [];

  for (const milestone of TIME_PROGRESSION_MILESTONES) {
    const milestoneStepIdx = ORDER_TIMELINE_STEPS.indexOf(milestone.status);
    if (milestoneStepIdx <= currentStepIdx) continue;

    const milestoneTimeMs = createdMs + Math.round(totalSpanMs * milestone.fraction);
    if (nowMs >= milestoneTimeMs) {
      currentStatus = milestone.status;
      currentStepIdx = milestoneStepIdx;
      if (!existingStatuses.has(milestone.status)) {
        newEvents.push({
          status: milestone.status,
          note: milestone.note,
          timestamp: new Date(milestoneTimeMs),
        });
        existingStatuses.add(milestone.status);
      }
    }
  }

  return {
    changed: currentStatus !== order.status || newEvents.length > 0,
    status: currentStatus,
    newEvents,
  };
}
