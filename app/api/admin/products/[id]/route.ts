import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { canEditProduct } from "@/lib/auth/rbac";
import { productUpdateSchema } from "@/lib/validation/schemas";
import { calculateSalePrice } from "@/lib/orders/calculations";
import { stripHtml } from "@/lib/utils";
import { writeAuditLog } from "@/lib/security/audit";
import { requireSameOrigin } from "@/lib/security/csrf";
import { dispatchNewProductNewsletter } from "@/lib/jobs/newsletter-broadcast";
import { sendNewProductPushNotification } from "@/lib/notifications/fcm-server";
import { logger } from "@/lib/security/logger";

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
  if (!canEditProduct(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  const productsCol = await collections.products();
  const query = ObjectId.isValid(id)
    ? { $or: [{ _id: id }, { _id: new ObjectId(id) as unknown as string }] }
    : { _id: id };

  const existing = await productsCol.findOne(query);
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const json = await req.json().catch(() => null);
  const parsed = productUpdateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const nextPrice = parsed.data.price ?? existing.price;
  const nextDiscount =
    parsed.data.discountPercent ?? existing.discountPercent;
  const salePrice = calculateSalePrice(nextPrice, nextDiscount);

  const updateFields: Record<string, unknown> = {
    updatedAt: new Date(),
    salePrice,
  };

  if (parsed.data.name !== undefined)
    updateFields.name = stripHtml(parsed.data.name);
  if (parsed.data.shortDescription !== undefined)
    updateFields.shortDescription = stripHtml(parsed.data.shortDescription);
  if (parsed.data.description !== undefined)
    updateFields.description = stripHtml(parsed.data.description);
  if (parsed.data.category !== undefined)
    updateFields.category = parsed.data.category;
  if (parsed.data.price !== undefined) updateFields.price = parsed.data.price;
  if (parsed.data.discountPercent !== undefined)
    updateFields.discountPercent = parsed.data.discountPercent;
  if (parsed.data.stock !== undefined) updateFields.stock = parsed.data.stock;
  if (parsed.data.published !== undefined)
    updateFields.published = parsed.data.published;
  if (parsed.data.featured !== undefined)
    updateFields.featured = parsed.data.featured;
  if (parsed.data.images !== undefined)
    updateFields.images = parsed.data.images;

  const updated = await productsCol.findOneAndUpdate(
    { _id: existing._id },
    { $set: updateFields },
    { returnDocument: "after" }
  );

  const newlyPublished = !existing.published && parsed.data.published === true;
  const newlyUnpublished =
    existing.published && parsed.data.published === false;

  await writeAuditLog({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: newlyPublished
      ? "PRODUCT_PUBLISHED"
      : newlyUnpublished
      ? "PRODUCT_UNPUBLISHED"
      : "PRODUCT_UPDATED",
    entityType: "product",
    entityId: String(existing._id),
    metadata: { slug: existing.slug },
  });

  if (newlyPublished && updated) {
    const productObj = { ...updated, _id: String(updated._id) };
    dispatchNewProductNewsletter(productObj).catch((err) =>
      logger.error("newsletter_publish_err", err)
    );
    sendNewProductPushNotification(productObj).catch((err) =>
      logger.error("push_publish_err", err)
    );
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/shop/${existing.slug}`);

  return NextResponse.json({ ok: true, salePrice });
}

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
  if (!canEditProduct(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  const productsCol = await collections.products();
  const query = ObjectId.isValid(id)
    ? { $or: [{ _id: id }, { _id: new ObjectId(id) as unknown as string }] }
    : { _id: id };

  const existing = await productsCol.findOne(query);
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  await productsCol.deleteOne({ _id: existing._id });
  await writeAuditLog({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "PRODUCT_DELETED",
    entityType: "product",
    entityId: String(existing._id),
    metadata: { slug: existing.slug, name: existing.name },
  });

  revalidatePath("/");
  revalidatePath("/shop");

  return NextResponse.json({ ok: true });
}
