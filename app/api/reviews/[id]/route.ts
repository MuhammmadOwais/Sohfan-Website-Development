import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { canModerateReviews } from "@/lib/auth/rbac";
import { writeAuditLog } from "@/lib/security/audit";
import { requireSameOrigin } from "@/lib/security/csrf";
import { recalculateProductRating } from "../route";

export async function DELETE(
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

  const { id } = await params;
  const reviewsCol = await collections.reviews();
  const query = ObjectId.isValid(id)
    ? { $or: [{ _id: id }, { _id: new ObjectId(id) as unknown as string }] }
    : { _id: id };

  const review = await reviewsCol.findOne(query);
  if (!review) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  const isOwner = review.userId === session.user.id;
  const isModerator = canModerateReviews(session.user.role);

  if (!isOwner && !isModerator) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  await reviewsCol.deleteOne({ _id: review._id });
  await recalculateProductRating(review.productId);

  if (isModerator && !isOwner) {
    await writeAuditLog({
      actorId: session.user.id,
      actorRole: session.user.role,
      action: "REVIEW_DELETED",
      entityType: "review",
      entityId: String(review._id),
      metadata: { productId: review.productId },
    });
  }

  return NextResponse.json({ ok: true });
}
