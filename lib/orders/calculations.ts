export function calculateSalePrice(
  price: number,
  discountPercent: number
): number {
  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Price must be a non-negative number.");
  }
  const clampedDiscount = Math.min(
    95,
    Math.max(0, Number.isFinite(discountPercent) ? discountPercent : 0)
  );
  return Math.round(price * (1 - clampedDiscount / 100));
}

export interface PricedCartLineInput {
  unitPrice: number;
  discountPercent: number;
  quantity: number;
}

export interface DeliverySettingsInput {
  freeShippingThreshold: number;
  deliveryFee: number;
}

export interface OrderPricingSummary {
  grossSubtotal: number;
  discountTotal: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export function calculateOrderTotals(
  items: PricedCartLineInput[],
  settings: DeliverySettingsInput
): OrderPricingSummary {
  let grossSubtotal = 0;
  let subtotal = 0;

  for (const item of items) {
    if (item.quantity <= 0 || !Number.isInteger(item.quantity)) {
      throw new Error("Item quantity must be a positive integer.");
    }
    const unitSale = calculateSalePrice(item.unitPrice, item.discountPercent);
    grossSubtotal += Math.round(item.unitPrice) * item.quantity;
    subtotal += unitSale * item.quantity;
  }

  const discountTotal = Math.max(0, grossSubtotal - subtotal);
  const deliveryFee =
    subtotal === 0 || subtotal >= settings.freeShippingThreshold
      ? 0
      : Math.max(0, Math.round(settings.deliveryFee));
  const total = subtotal + deliveryFee;

  return {
    grossSubtotal,
    discountTotal,
    subtotal,
    deliveryFee,
    total,
  };
}

export function calculateEstimatedDeliveryDate(
  maxDays: number,
  fromDate: Date = new Date()
): Date {
  const safeDays = Math.max(1, Math.min(60, Math.round(maxDays)));
  const result = new Date(fromDate);
  result.setDate(result.getDate() + safeDays);
  return result;
}
