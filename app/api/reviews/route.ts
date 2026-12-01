import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { getProductById } from "@/lib/db/products";
import { reviewSchema } from "@/lib/validation/schemas";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";
import { stripHtml } from "@/lib/utils";

export async function recalculateProductRating(productId: string) {
  const reviewsCol = await collections.reviews();
  const productsCol = await collections.products();

  const agg = await reviewsCol
    .aggregate<{ avg: number; count: number }>([
      { $match: { productId, status: "PUBLISHED" } },
      {
        $group: {
          _id: "$productId",
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ])
    .toArray();

  const ratingAverage = agg[0]?.avg ? Number(agg[0].avg.toFixed(2)) : 0;
  const ratingCount = agg[0]?.count || 0;

  const filter = ObjectId.isValid(productId)
    ? { $or: [{ _id: productId }, { _id: new ObjectId(productId) as unknown as string }] }
    : { _id: productId };

  await productsCol.updateOne(filter, {
    $set: { ratingAverage, ratingCount, updatedAt: new Date() },
  });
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
      { error: "Please sign in to submit a review." },
      { status: 401 }
    );
  }

  const rl = await consumeRateLimit(`review:${session.user.id}`, 10, 3600);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Review limit reached. Please try again later." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review payload." },
      { status: 400 }
    );
  }

  const product = await getProductById(parsed.data.productId);
  if (!product || !product.published) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const cleanComment = stripHtml(parsed.data.comment);
  if (cleanComment.length < 5) {
    return NextResponse.json(
      { error: "Comment must contain plain readable text (min 5 chars)." },
      { status: 400 }
    );
  }

  const displayName =
    `${session.user.firstName} ${session.user.lastName}`.trim() ||
    session.user.name ||
    "SOHFAN Customer";

  const now = new Date();
  const reviewsCol = await collections.reviews();
  const saved = await reviewsCol.findOneAndUpdate(
    { userId: session.user.id, productId: product.id },
    {
      $set: {
        userName: displayName,
        rating: parsed.data.rating,
        comment: cleanComment,
        status: "PUBLISHED",
        updatedAt: now,
      },
      $setOnInsert: {
        userId: session.user.id,
        productId: product.id,
        createdAt: now,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  await recalculateProductRating(product.id);

  const analyticsCol = await collections.analytics();
  await analyticsCol.insertOne({
    userId: session.user.id,
    sessionId: "auth",
    eventType: "REVIEW_CREATED",
    path: `/shop/${product.slug}`,
    productId: product.id,
    metadata: { rating: parsed.data.rating },
    timestamp: now,
  });

  return NextResponse.json(
    {
      ok: true,
      review: saved
        ? {
            id: String(saved._id),
            userId: saved.userId,
            userName: saved.userName,
            rating: saved.rating,
            comment: saved.comment,
            createdAt: saved.createdAt.toISOString(),
          }
        : null,
    },
    { status: 201 }
  );
}
