import { describe, it, expect } from "vitest";
import {
  calculateSalePrice,
  calculateOrderTotals,
  calculateEstimatedDeliveryDate,
} from "@/lib/orders/calculations";

describe("Order & Price Calculations", () => {
  it("computes discounted sale price accurately on server", () => {
    expect(calculateSalePrice(10000, 20)).toBe(8000);
    expect(calculateSalePrice(2499, 0)).toBe(2499);
    expect(calculateSalePrice(5000, 15)).toBe(4250);
  });

  it("clamps invalid discounts and rejects negative prices", () => {
    expect(calculateSalePrice(1000, 99)).toBe(50); // clamped to 95% max
    expect(calculateSalePrice(1000, -10)).toBe(1000);
    expect(() => calculateSalePrice(-100, 10)).toThrow();
  });

  it("calculates subtotal, discount total, delivery fee, and final COD total", () => {
    const summary = calculateOrderTotals(
      [
        { unitPrice: 2000, discountPercent: 10, quantity: 2 }, // 1800 * 2 = 3600
      ],
      { freeShippingThreshold: 5000, deliveryFee: 350 }
    );

    expect(summary.grossSubtotal).toBe(4000);
    expect(summary.discountTotal).toBe(400);
    expect(summary.subtotal).toBe(3600);
    expect(summary.deliveryFee).toBe(350);
    expect(summary.total).toBe(3950);
  });

  it("applies complimentary delivery when subtotal meets threshold", () => {
    const summary = calculateOrderTotals(
      [{ unitPrice: 5000, discountPercent: 0, quantity: 1 }],
      { freeShippingThreshold: 5000, deliveryFee: 350 }
    );
    expect(summary.deliveryFee).toBe(0);
    expect(summary.total).toBe(5000);
  });

  it("computes estimated delivery date from configurable max days", () => {
    const base = new Date("2026-12-01T00:00:00Z");
    const est = calculateEstimatedDeliveryDate(5, base);
    expect(est.toISOString().slice(0, 10)).toBe("2026-12-06");
  });
});
