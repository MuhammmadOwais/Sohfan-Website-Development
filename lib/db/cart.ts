import { ObjectId } from "mongodb";
import { collections } from "./collections";
import { isMongoConfigured } from "./client";
import { getSiteSettings } from "./settings";
import { calculateOrderTotals, calculateSalePrice } from "@/lib/orders/calculations";

export interface HydratedCartItem {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  unitPrice: number;
  discountPercent: number;
  salePrice: number;
  quantity: number;
  lineTotal: number;
  stock: number;
  currency: string;
}

export interface HydratedCartSummary {
  items: HydratedCartItem[];
  totalQuantity: number;
  grossSubtotal: number;
  discountTotal: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  freeShippingThreshold: number;
  currency: string;
}

export async function getHydratedUserCart(
  userId: string
): Promise<HydratedCartSummary> {
  const settings = await getSiteSettings();
  if (!isMongoConfigured()) {
    return {
      items: [],
      totalQuantity: 0,
      grossSubtotal: 0,
      discountTotal: 0,
      subtotal: 0,
      deliveryFee: 0,
      total: 0,
      freeShippingThreshold: settings.freeShippingThreshold,
      currency: settings.currency,
    };
  }

  const [cartsCol, productsCol] = await Promise.all([
    collections.carts(),
    collections.products(),
  ]);

  const cart = await cartsCol.findOne({ userId });
  if (!cart || !cart.items.length) {
    return {
      items: [],
      totalQuantity: 0,
      grossSubtotal: 0,
      discountTotal: 0,
      subtotal: 0,
      deliveryFee: 0,
      total: 0,
      freeShippingThreshold: settings.freeShippingThreshold,
      currency: settings.currency,
    };
  }

  const objectIds = cart.items
    .filter((i) => ObjectId.isValid(i.productId))
    .map((i) => new ObjectId(i.productId));
  const stringIds = cart.items.map((i) => i.productId);

  const products = await productsCol
    .find({
      published: true,
      $or: [
        { _id: { $in: stringIds } },
        ...(objectIds.length > 0
          ? [{ _id: { $in: objectIds as unknown as string[] } }]
          : []),
      ],
    })
    .toArray();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const hydratedItems: HydratedCartItem[] = [];
  for (const item of cart.items) {
    const product = productMap.get(item.productId);
    if (!product) continue;

    const unitSale = calculateSalePrice(
      product.price,
      product.discountPercent || 0
    );
    const qty = Math.max(1, Math.min(item.quantity, product.stock || 1));

    hydratedItems.push({
      productId: String(product._id),
      slug: product.slug,
      name: product.name,
      imageUrl: product.images[0]?.secureUrl || "",
      unitPrice: product.price,
      discountPercent: product.discountPercent || 0,
      salePrice: unitSale,
      quantity: qty,
      lineTotal: unitSale * qty,
      stock: product.stock,
      currency: product.currency || settings.currency,
    });
  }

  const totals = calculateOrderTotals(
    hydratedItems.map((i) => ({
      unitPrice: i.unitPrice,
      discountPercent: i.discountPercent,
      quantity: i.quantity,
    })),
    {
      freeShippingThreshold: settings.freeShippingThreshold,
      deliveryFee: settings.deliveryFee,
    }
  );

  const totalQuantity = hydratedItems.reduce((sum, i) => sum + i.quantity, 0);

  return {
    items: hydratedItems,
    totalQuantity,
    ...totals,
    freeShippingThreshold: settings.freeShippingThreshold,
    currency: settings.currency,
  };
}
