import { NextRequest, NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { getProductById } from "@/lib/db/products";
import { getHydratedUserCart } from "@/lib/db/cart";
import { cartMutationSchema } from "@/lib/validation/schemas";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const cart = await getHydratedUserCart(session.user.id);
  return NextResponse.json(cart);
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
      { error: "Please sign in to add items to your cart." },
      { status: 401 }
    );
  }

  const rl = await consumeRateLimit(`cart:${session.user.id}`, 40, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many cart updates. Please slow down." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = cartMutationSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid cart payload." },
      { status: 400 }
    );
  }

  const product = await getProductById(parsed.data.productId);
  if (!product || !product.published) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  if (product.stock <= 0) {
    return NextResponse.json(
      { error: "This product is currently out of stock." },
      { status: 400 }
    );
  }

  const cartsCol = await collections.carts();
  const existing = await cartsCol.findOne({ userId: session.user.id });
  const items = existing?.items || [];
  const idx = items.findIndex((i) => i.productId === product.id);
  const currentQty = idx >= 0 ? items[idx].quantity : 0;
  const nextQty = currentQty + parsed.data.quantity;

  if (nextQty > product.stock) {
    return NextResponse.json(
      { error: `Only ${product.stock} unit(s) available in stock.` },
      { status: 400 }
    );
  }

  if (nextQty > 20) {
    return NextResponse.json(
      { error: "Maximum 20 units per item allowed." },
      { status: 400 }
    );
  }

  if (idx >= 0) {
    items[idx] = {
      productId: product.id,
      quantity: nextQty,
      priceSnapshot: product.salePrice,
    };
  } else {
    items.push({
      productId: product.id,
      quantity: nextQty,
      priceSnapshot: product.salePrice,
    });
  }

  await cartsCol.updateOne(
    { userId: session.user.id },
    { $set: { items, updatedAt: new Date() }, $setOnInsert: { userId: session.user.id } },
    { upsert: true }
  );

  const analyticsCol = await collections.analytics();
  await analyticsCol.insertOne({
    userId: session.user.id,
    sessionId: "auth",
    eventType: "ADD_TO_CART",
    path: "/cart",
    productId: product.id,
    metadata: { quantity: parsed.data.quantity },
    timestamp: new Date(),
  });

  const hydrated = await getHydratedUserCart(session.user.id);
  return NextResponse.json(hydrated);
}

export async function PATCH(req: NextRequest) {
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
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const rl = await consumeRateLimit(`cart:${session.user.id}`, 40, 60);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many cart updates." }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = cartMutationSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid quantity." }, { status: 400 });
  }

  const product = await getProductById(parsed.data.productId);
  if (!product || !product.published) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  if (parsed.data.quantity > product.stock) {
    return NextResponse.json(
      { error: `Only ${product.stock} unit(s) in stock.` },
      { status: 400 }
    );
  }

  const cartsCol = await collections.carts();
  const cart = await cartsCol.findOne({ userId: session.user.id });
  const items = (cart?.items || []).map((item) =>
    item.productId === product.id
      ? {
          productId: product.id,
          quantity: parsed.data.quantity,
          priceSnapshot: product.salePrice,
        }
      : item
  );

  await cartsCol.updateOne(
    { userId: session.user.id },
    { $set: { items, updatedAt: new Date() } }
  );

  const hydrated = await getHydratedUserCart(session.user.id);
  return NextResponse.json(hydrated);
}

export async function DELETE(req: NextRequest) {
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
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const productId = req.nextUrl.searchParams.get("productId") || "";
  if (!productId) {
    return NextResponse.json({ error: "productId required." }, { status: 400 });
  }

  const cartsCol = await collections.carts();
  const cart = await cartsCol.findOne({ userId: session.user.id });
  const nextItems = (cart?.items || []).filter(
    (i) => i.productId !== productId
  );

  await cartsCol.updateOne(
    { userId: session.user.id },
    { $set: { items: nextItems, updatedAt: new Date() } }
  );

  const analyticsCol = await collections.analytics();
  await analyticsCol.insertOne({
    userId: session.user.id,
    sessionId: "auth",
    eventType: "REMOVE_FROM_CART",
    path: "/cart",
    productId,
    timestamp: new Date(),
  });

  const hydrated = await getHydratedUserCart(session.user.id);
  return NextResponse.json(hydrated);
}
