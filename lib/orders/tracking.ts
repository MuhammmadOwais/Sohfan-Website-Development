import crypto from "node:crypto";

/**
 * Generates a cryptographically random, non-sequential 12-digit tracking number.
 * Range: 100000000000 to 999999999999 (always exactly 12 digits).
 */
export function generateTrackingNumber(): string {
  return crypto.randomInt(100_000_000_000, 1_000_000_000_000).toString();
}

export function isValidTrackingNumber(value: string): boolean {
  return /^[1-9]\d{11}$/.test(value);
}

/**
 * Generates a human-friendly unique order reference (distinct from trackingNumber).
 */
export function generateOrderNumber(date: Date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SHF-${y}${m}${d}-${rand}`;
}
