import { describe, it, expect } from "vitest";
import {
  generateTrackingNumber,
  isValidTrackingNumber,
  generateOrderNumber,
} from "@/lib/orders/tracking";
import {
  isValidStatusTransition,
  getAllowedNextStatuses,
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
});
