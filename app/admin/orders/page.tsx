import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { syncOrdersListTimeProgress } from "@/lib/orders/auto-progress";
import {
  AdminOrdersClient,
  type SerializedAdminOrder,
} from "@/components/admin/AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  await requireRolePage(isSuperAdmin, "/admin/products/new");

  const rawDocs = isMongoConfigured()
    ? await (await collections.orders())
        .find({})
        .sort({ createdAt: -1 })
        .limit(150)
        .toArray()
    : [];

  const docs = await syncOrdersListTimeProgress(rawDocs);

  const serialized: SerializedAdminOrder[] = docs.map((o) => ({
    id: String(o._id),
    orderNumber: o.orderNumber,
    trackingNumber: o.trackingNumber,
    customerName:
      `${o.customerSnapshot.firstName} ${o.customerSnapshot.lastName}`.trim(),
    customerEmail: o.customerSnapshot.email,
    customerPhone: o.customerSnapshot.phone,
    address: o.customerSnapshot.address,
    total: o.total,
    currency: o.currency,
    status: o.status,
    itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
    createdAt: o.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">FULFILLMENT</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          Cash on Delivery Orders ({serialized.length})
        </h1>
      </div>

      <AdminOrdersClient initialOrders={serialized} />
    </div>
  );
}
