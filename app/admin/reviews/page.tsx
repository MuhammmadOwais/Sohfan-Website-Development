import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import {
  AdminReviewsClient,
  type AdminReviewRow,
} from "@/components/admin/AdminReviewsClient";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireRolePage(isSuperAdmin, "/admin/products/new");

  const docs = isMongoConfigured()
    ? await (await collections.reviews())
        .find({})
        .sort({ createdAt: -1 })
        .limit(150)
        .toArray()
    : [];

  const rows: AdminReviewRow[] = docs.map((r) => ({
    id: String(r._id),
    userName: r.userName,
    productId: r.productId,
    rating: r.rating,
    comment: r.comment,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">MODERATION</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          Reviews &amp; Comments ({rows.length})
        </h1>
      </div>

      <AdminReviewsClient initialReviews={rows} />
    </div>
  );
}
