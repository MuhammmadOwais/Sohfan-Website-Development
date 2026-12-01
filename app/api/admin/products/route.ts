import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { canCreateProduct, canManageProductsList } from "@/lib/auth/rbac";
import { getSiteSettings } from "@/lib/db/settings";
import { productCreateSchema } from "@/lib/validation/schemas";
import { calculateSalePrice } from "@/lib/orders/calculations";
import { slugify, stripHtml } from "@/lib/utils";
import { writeAuditLog } from "@/lib/security/audit";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";
import { dispatchNewProductNewsletter } from "@/lib/jobs/newsletter-broadcast";
import { sendNewProductPushNotification } from "@/lib/notifications/fcm-server";
import { logger } from "@/lib/security/logger";
import type { ProductDoc } from "@/types";

async function allocateUniqueSlug(desired: string): Promise<string> {
  const base = slugify(desired) || `sohfan-piece-${Date.now()}`;
  const productsCol = await collections.products();
  const exact = await productsCol.findOne(
    { slug: base },
    { projection: { _id: 1 } }
  );
  if (!exact) return base;

  for (let i = 2; i < 50; i++) {
    const candidate = `${base}-${i}`;
    const exists = await productsCol.findOne(
      { slug: candidate },
      { projection: { _id: 1 } }
    );
    if (!exists) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json({ products: [] });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canManageProductsList(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const col = await collections.products();
  const docs = await col.find({}).sort({ createdAt: -1 }).limit(200).toArray();
  return NextResponse.json({
    products: docs.map((d) => ({ ...d, _id: String(d._id) })),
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
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canCreateProduct(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const rl = await consumeRateLimit(`admin-prod:${session.user.id}`, 30, 3600);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = productCreateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product payload." },
      { status: 400 }
    );
  }

  const settings = await getSiteSettings();
  const uniqueSlug = await allocateUniqueSlug(
    parsed.data.slug || parsed.data.name
  );
  const serverSalePrice = calculateSalePrice(
    parsed.data.price,
    parsed.data.discountPercent
  );
  const now = new Date();

  const newDoc: ProductDoc = {
    slug: uniqueSlug,
    name: stripHtml(parsed.data.name),
    shortDescription: stripHtml(parsed.data.shortDescription),
    description: stripHtml(parsed.data.description),
    category: parsed.data.category,
    colors: parsed.data.colors.map(stripHtml),
    sizes: parsed.data.sizes.map(stripHtml),
    images: parsed.data.images.map((img) => ({
      cloudinaryPublicId: img.cloudinaryPublicId,
      secureUrl: img.secureUrl,
      width: img.width,
      height: img.height,
      alt: stripHtml(img.alt),
    })),
    price: parsed.data.price,
    discountPercent: parsed.data.discountPercent,
    salePrice: serverSalePrice,
    currency: settings.currency,
    stock: parsed.data.stock,
    published: parsed.data.published,
    featured: parsed.data.featured,
    ratingAverage: 0,
    ratingCount: 0,
    createdBy: session.user.id,
    createdAt: now,
    updatedAt: now,
  };

  const productsCol = await collections.products();
  const inserted = await productsCol.insertOne(newDoc);
  const savedProduct: ProductDoc = {
    ...newDoc,
    _id: String(inserted.insertedId),
  };

  await writeAuditLog({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "PRODUCT_CREATED",
    entityType: "product",
    entityId: String(inserted.insertedId),
    metadata: {
      slug: uniqueSlug,
      published: savedProduct.published,
      price: savedProduct.price,
      salePrice: savedProduct.salePrice,
    },
  });

  if (savedProduct.published) {
    await writeAuditLog({
      actorId: session.user.id,
      actorRole: session.user.role,
      action: "PRODUCT_PUBLISHED",
      entityType: "product",
      entityId: String(inserted.insertedId),
      metadata: { slug: uniqueSlug },
    });

    dispatchNewProductNewsletter(savedProduct).catch((err) =>
      logger.error("newsletter_broadcast_err", err, { slug: uniqueSlug })
    );
    sendNewProductPushNotification(savedProduct).catch((err) =>
      logger.error("push_broadcast_err", err, { slug: uniqueSlug })
    );
  }

  revalidatePath("/");
  revalidatePath("/shop");

  return NextResponse.json(
    {
      ok: true,
      id: String(inserted.insertedId),
      slug: uniqueSlug,
      salePrice: serverSalePrice,
    },
    { status: 201 }
  );
}
