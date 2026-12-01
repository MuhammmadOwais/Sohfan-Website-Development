import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/db/settings";
import { checkoutSchema } from "@/lib/validation/schemas";
import {
  calculateEstimatedDeliveryDate,
  calculateOrderTotals,
  calculateSalePrice,
} from "@/lib/orders/calculations";
import {
  generateOrderNumber,
  generateTrackingNumber,
} from "@/lib/orders/tracking";
import { sendOrderConfirmationEmail } from "@/lib/email/service";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";
import { stripHtml } from "@/lib/utils";
import { logger } from "@/lib/security/logger";
import type { OrderDoc, OrderItemSnapshot } from "@/types";

async function generateUniqueTrackingNumber(): Promise<string> {
  const ordersCol = await collections.orders();
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = generateTrackingNumber();
    const exists = await ordersCol.findOne(
      { trackingNumber: candidate },
      { projection: { _id: 1 } }
    );
    if (!exists) return candidate;
  }
  throw new Error("Unable to allocate unique 12-digit tracking number.");
}

export async function POST(req: NextRequest) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to place your order." },
      { status: 401 }
    );
  }

  const rl = await consumeRateLimit(`checkout:${session.user.id}`, 10, 3600);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please wait before trying again." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
      { status: 400 }
    );
  }

  const ordersCol = await collections.orders();

  // Idempotency check prevents duplicate COD orders from double-clicks/retries
  const existingOrder = await ordersCol.findOne({
    userId: session.user.id,
    idempotencyKey: parsed.data.idempotencyKey,
  });
  if (existingOrder) {
    return NextResponse.json({
      ok: true,
      orderId: String(existingOrder._id),
      orderNumber: existingOrder.orderNumber,
      trackingNumber: existingOrder.trackingNumber,
      deduplicated: true,
    });
  }

  const [cartsCol, productsCol, settings] = await Promise.all([
    collections.carts(),
    collections.products(),
    getSiteSettings(),
  ]);

  const cart = await cartsCol.findOne({ userId: session.user.id });
  if (!cart || !cart.items.length) {
    return NextResponse.json(
      { error: "Your shopping bag is empty." },
      { status: 400 }
    );
  }

  const ids = cart.items.map((i) => i.productId);
  const objectIds = ids
    .filter((id) => ObjectId.isValid(id))
    .map((id) => new ObjectId(id));

  const products = await productsCol
    .find({
      published: true,
      $or: [
        { _id: { $in: ids } },
        ...(objectIds.length > 0
          ? [{ _id: { $in: objectIds as unknown as string[] } }]
          : []),
      ],
    })
    .toArray();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const orderItems: OrderItemSnapshot[] = [];
  const decremented: Array<{ id: unknown; qty: number }> = [];

  try {
    for (const cartItem of cart.items) {
      const product = productMap.get(cartItem.productId);
      if (!product) {
        throw new Error("One or more items in your bag are no longer available.");
      }
      if (cartItem.quantity <= 0 || !Number.isInteger(cartItem.quantity)) {
        throw new Error("Invalid item quantity in bag.");
      }

      const res = await productsCol.updateOne(
        { _id: product._id, stock: { $gte: cartItem.quantity } },
        { $inc: { stock: -cartItem.quantity }, $set: { updatedAt: new Date() } }
      );
      if (res.modifiedCount === 0) {
        throw new Error(
          `Insufficient stock for "${product.name}". Only ${product.stock} left.`
        );
      }
      decremented.push({ id: product._id, qty: cartItem.quantity });

      const salePrice = calculateSalePrice(
        product.price,
        product.discountPercent || 0
      );

      orderItems.push({
        productId: String(product._id),
        productName: product.name,
        slug: product.slug,
        imageUrl: product.images[0]?.secureUrl || "",
        quantity: cartItem.quantity,
        unitPrice: product.price,
        discountPercent: product.discountPercent || 0,
        salePrice,
        lineTotal: salePrice * cartItem.quantity,
      });
    }
  } catch (stockErr) {
    // Rollback any decremented stock
    for (const dec of decremented) {
      await productsCol
        .updateOne({ _id: dec.id as string }, { $inc: { stock: dec.qty } })
        .catch(() => undefined);
    }
    return NextResponse.json(
      {
        error:
          stockErr instanceof Error
            ? stockErr.message
            : "Stock verification failed.",
      },
      { status: 400 }
    );
  }

  const totals = calculateOrderTotals(
    orderItems.map((i) => ({
      unitPrice: i.unitPrice,
      discountPercent: i.discountPercent,
      quantity: i.quantity,
    })),
    {
      freeShippingThreshold: settings.freeShippingThreshold,
      deliveryFee: settings.deliveryFee,
    }
  );

  const now = new Date();
  const trackingNumber = await generateUniqueTrackingNumber();
  const orderNumber = generateOrderNumber(now);
  const estimatedDeliveryDate = calculateEstimatedDeliveryDate(
    settings.estimatedDeliveryDaysMax,
    now
  );

  const newOrder: OrderDoc = {
    orderNumber,
    userId: session.user.id,
    idempotencyKey: parsed.data.idempotencyKey,
    customerSnapshot: {
      firstName: stripHtml(parsed.data.firstName),
      lastName: stripHtml(parsed.data.lastName),
      email: parsed.data.email,
      phone: stripHtml(parsed.data.phone),
      address: stripHtml(parsed.data.address),
      postalCode: stripHtml(parsed.data.postalCode),
    },
    items: orderItems,
    grossSubtotal: totals.grossSubtotal,
    discountTotal: totals.discountTotal,
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    total: totals.total,
    currency: settings.currency,
    paymentMethod: "CASH_ON_DELIVERY",
    trackingNumber,
    status: "PLACED",
    estimatedDeliveryDate,
    trackingEvents: [
      {
        status: "PLACED",
        note: "Order placed with Cash on Delivery.",
        timestamp: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  const inserted = await ordersCol.insertOne(newOrder);
  const createdOrder: OrderDoc = {
    ...newOrder,
    _id: String(inserted.insertedId),
  };

  // Clear user's cart
  await cartsCol.updateOne(
    { userId: session.user.id },
    { $set: { items: [], updatedAt: now } }
  );

  // Analytics event
  const analyticsCol = await collections.analytics();
  await analyticsCol.insertOne({
    userId: session.user.id,
    sessionId: "auth",
    eventType: "ORDER_CREATED",
    path: "/checkout",
    productId: null,
    metadata: {
      orderId: String(inserted.insertedId),
      orderNumber,
      total: totals.total,
    },
    timestamp: now,
  });

  // Non-blocking confirmation email
  const estimatedWindow = `${settings.estimatedDeliveryDaysMin}–${settings.estimatedDeliveryDaysMax} business days`;
  sendOrderConfirmationEmail(createdOrder, estimatedWindow).catch((err) => {
    logger.error("order_confirmation_email_dispatch_failed", err, {
      orderNumber,
    });
  });

  return NextResponse.json(
    {
      ok: true,
      orderId: String(inserted.insertedId),
      orderNumber,
      trackingNumber,
    },
    { status: 201 }
  );
}

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json({ orders: [] });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const ordersCol = await collections.orders();
  const orders = await ordersCol
    .find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();

  return NextResponse.json({
    orders: orders.map((o) => ({
      ...o,
      _id: String(o._id),
    })),
  });
}

void crypto;
