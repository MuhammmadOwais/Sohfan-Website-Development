import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { getProductById } from "@/lib/db/products";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";

const toggleSchema = z.object({
  productId: z.string().trim().min(1),
});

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
      { error: "Authentication required to save favourites." },
      { status: 401 }
    );
  }

  const rl = await consumeRateLimit(`fav:${session.user.id}`, 40, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please slow down." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = toggleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  const product = await getProductById(parsed.data.productId);
  if (!product || !product.published) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const favCol = await collections.favourites();
  const existing = await favCol.findOne({
    userId: session.user.id,
    productId: product.id,
  });

  const analyticsCol = await collections.analytics();
  if (existing) {
    await favCol.deleteOne({ _id: existing._id });
    await analyticsCol.insertOne({
      userId: session.user.id,
      sessionId: "auth",
      eventType: "FAVOURITE_REMOVE",
      path: "/shop",
      productId: product.id,
      timestamp: new Date(),
    });
    return NextResponse.json({ ok: true, favourited: false });
  }

  await favCol.insertOne({
    userId: session.user.id,
    productId: product.id,
    createdAt: new Date(),
  });
  await analyticsCol.insertOne({
    userId: session.user.id,
    sessionId: "auth",
    eventType: "FAVOURITE_ADD",
    path: "/shop",
    productId: product.id,
    timestamp: new Date(),
  });

  return NextResponse.json({ ok: true, favourited: true });
}
