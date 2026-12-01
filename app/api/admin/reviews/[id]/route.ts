import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { canModerateReviews } from "@/lib/auth/rbac";
import { writeAuditLog } from "@/lib/security/audit";
import { requireSameOrigin } from "@/lib/security/csrf";
import { recalculateProductRating } from "@/app/api/reviews/route";

const modSchema = z.object({
  status: z.enum(["PUBLISHED", "HIDDEN", "FLAGGED"]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canModerateReviews(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  const reviewsCol = await collections.reviews();
  const query = ObjectId.isValid(id)
    ? { $or: [{ _id: id }, { _id: new ObjectId(id) as unknown as string }] }
    : { _id: id };

  const review = await reviewsCol.findOne(query);
  if (!review) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  const json = await req.json().catch(() => null);
  const parsed = modSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  await reviewsCol.updateOne(
    { _id: review._id },
    { $set: { status: parsed.data.status, updatedAt: new Date() } }
  );
  await recalculateProductRating(review.productId);

  await writeAuditLog({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "REVIEW_MODERATED",
    entityType: "review",
    entityId: String(review._id),
    metadata: { status: parsed.data.status },
  });

  return NextResponse.json({ ok: true });
}
