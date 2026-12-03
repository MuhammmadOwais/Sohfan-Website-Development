import { describe, it, expect } from "vitest";
import {
  generateTrackingNumber,
  isValidTrackingNumber,
  generateOrderNumber,
} from "@/lib/orders/tracking";
import {
  isValidStatusTransition,
  getAllowedNextStatuses,
  computeTimeBasedOrderProgression,
} from "@/lib/orders/status";

describe("Tracking Number & Order State Machine", () => {
  it("generates unique 12-digit non-zero-prefixed tracking numbers", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const code = generateTrackingNumber();
      expect(code).toHaveLength(12);
      expect(isValidTrackingNumber(code)).toBe(true);
      seen.add(code);
    }
    expect(seen.size).toBe(200);
  });

  it("formats order numbers distinctly from tracking numbers", () => {
    const ord = generateOrderNumber(new Date("2026-12-01T10:00:00Z"));
    expect(ord).toMatch(/^SHF-20261201-[A-F0-9]{6}$/);
  });

  it("enforces valid order status transitions", () => {
    expect(isValidStatusTransition("PLACED", "CONFIRMED")).toBe(true);
    expect(isValidStatusTransition("PLACED", "DELIVERED")).toBe(false);
    expect(isValidStatusTransition("OUT_FOR_DELIVERY", "DELIVERED")).toBe(true);
    expect(isValidStatusTransition("DELIVERED", "CANCELLED")).toBe(false);
    expect(getAllowedNextStatuses("DELIVERED")).toEqual([]);
  });

  it("automatically progresses order status over days up to estimated delivery", () => {
    const createdAt = new Date("2026-12-01T10:00:00Z");
    const estimatedDeliveryDate = new Date("2026-12-05T10:00:00Z"); // 4-day window
    const baseOrder = {
      status: "PLACED" as const,
      createdAt,
      estimatedDeliveryDate,
      trackingEvents: [
        { status: "PLACED" as const, note: "Order placed.", timestamp: createdAt },
      ],
    };

    // Immediately after placement -> remains PLACED
    const day0 = computeTimeBasedOrderProgression(baseOrder, new Date("2026-12-01T10:30:00Z"));
    expect(day0.changed).toBe(false);
    expect(day0.status).toBe("PLACED");

    // Day 1 -> advances to CONFIRMED + PROCESSING
    const day1 = computeTimeBasedOrderProgression(baseOrder, new Date("2026-12-02T12:00:00Z"));
    expect(day1.changed).toBe(true);
    expect(day1.status).toBe("PROCESSING");
    expect(day1.newEvents.map((e) => e.status)).toEqual(["CONFIRMED", "PROCESSING"]);

    // Day 2.5 -> advances to SHIPPED
    const day2 = computeTimeBasedOrderProgression(baseOrder, new Date("2026-12-03T16:00:00Z"));
    expect(day2.status).toBe("SHIPPED");

    // Day 4+ -> completes at DELIVERED
    const day4 = computeTimeBasedOrderProgression(baseOrder, new Date("2026-12-05T12:00:00Z"));
    expect(day4.status).toBe("DELIVERED");
    expect(day4.newEvents).toHaveLength(5);

    // Cancelled orders never auto-advance
    const cancelled = computeTimeBasedOrderProgression(
      { ...baseOrder, status: "CANCELLED" },
      new Date("2026-12-10T10:00:00Z")
    );
    expect(cancelled.changed).toBe(false);
    expect(cancelled.status).toBe("CANCELLED");

    // Admin-advanced order never moves backward
    const fastTracked = computeTimeBasedOrderProgression(
      { ...baseOrder, status: "SHIPPED" },
      new Date("2026-12-01T12:00:00Z")
    );
    expect(fastTracked.changed).toBe(false);
    expect(fastTracked.status).toBe("SHIPPED");
  });
});
