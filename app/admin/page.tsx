import Link from "next/link";
import {
  Package,
  ShoppingCart,
  Users,
  Mail,
  Eye,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getSiteSettings } from "@/lib/db/settings";
import { formatCurrency } from "@/lib/utils";
import { ORDER_STATUS_LABELS } from "@/lib/orders/status";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await requireRolePage(isSuperAdmin, "/admin/products/new");

  const settings = await getSiteSettings();
  let stats = {
    totalUsers: 0,
    totalProducts: 0,
    publishedProducts: 0,
    totalOrders: 0,
    ordersToday: 0,
    totalRevenue: 0,
    newsletterCount: 0,
    productViews: 0,
  };
  let recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    status: keyof typeof ORDER_STATUS_LABELS;
    createdAt: Date;
  }> = [];

  if (isMongoConfigured()) {
    const [usersCol, productsCol, ordersCol, nlCol, analyticsCol] =
      await Promise.all([
        collections.users(),
        collections.products(),
        collections.orders(),
        collections.newsletter(),
        collections.analytics(),
      ]);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      totalProducts,
      publishedProducts,
      totalOrders,
      ordersToday,
      revAgg,
      newsletterCount,
      productViews,
      latestOrders,
    ] = await Promise.all([
      usersCol.countDocuments({}),
      productsCol.countDocuments({}),
      productsCol.countDocuments({ published: true }),
      ordersCol.countDocuments({}),
      ordersCol.countDocuments({ createdAt: { $gte: todayStart } }),
      ordersCol
        .aggregate<{ total: number }>([
          { $match: { status: { $ne: "CANCELLED" } } },
          { $group: { _id: null, total: { $sum: "$total" } } },
        ])
        .toArray(),
      nlCol.countDocuments({
        $or: [{ unsubscribedAt: null }, { unsubscribedAt: { $exists: false } }],
      }),
      analyticsCol.countDocuments({ eventType: "PRODUCT_VIEW" }),
      ordersCol.find({}).sort({ createdAt: -1 }).limit(6).toArray(),
    ]);

    stats = {
      totalUsers,
      totalProducts,
      publishedProducts,
      totalOrders,
      ordersToday,
      totalRevenue: revAgg[0]?.total || 0,
      newsletterCount,
      productViews,
    };

    recentOrders = latestOrders.map((o) => ({
      id: String(o._id),
      orderNumber: o.orderNumber,
      customerName: `${o.customerSnapshot.firstName} ${o.customerSnapshot.lastName}`.trim(),
      total: o.total,
      status: o.status,
      createdAt: o.createdAt,
    }));
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">SUPER ADMIN OVERVIEW</p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
            Studio Command
          </h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-[#20211F] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#A67C52]"
        >
          <span>Add New Product</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#82786D]">
            <span>Order Value (Non-Cancelled)</span>
            <TrendingUp className="h-4 w-4 text-[#A67C52]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-medium text-[#171917]">
            {formatCurrency(stats.totalRevenue, settings.currency)}
          </p>
          <p className="mt-1 text-xs text-[#514B43]">
            {stats.totalOrders} total orders ({stats.ordersToday} today)
          </p>
        </div>

        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#82786D]">
            <span>Catalog</span>
            <Package className="h-4 w-4 text-[#A67C52]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-medium text-[#171917]">
            {stats.publishedProducts} / {stats.totalProducts}
          </p>
          <p className="mt-1 text-xs text-[#514B43]">
            Published vs total products
          </p>
        </div>

        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#82786D]">
            <span>Registered Users</span>
            <Users className="h-4 w-4 text-[#A67C52]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-medium text-[#171917]">
            {stats.totalUsers}
          </p>
          <p className="mt-1 text-xs text-[#514B43]">
            {stats.newsletterCount} active newsletter subscribers
          </p>
        </div>

        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#82786D]">
            <span>Product Views</span>
            <Eye className="h-4 w-4 text-[#A67C52]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-medium text-[#171917]">
            {stats.productViews}
          </p>
          <p className="mt-1 text-xs text-[#514B43]">
            Recorded product impressions
          </p>
        </div>

        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#82786D]">
            <span>Newsletter Reach</span>
            <Mail className="h-4 w-4 text-[#A67C52]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-medium text-[#171917]">
            {stats.newsletterCount}
          </p>
          <p className="mt-1 text-xs text-[#514B43]">
            Opted-in subscribers
          </p>
        </div>

        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#82786D]">
            <span>Orders Today</span>
            <ShoppingCart className="h-4 w-4 text-[#A67C52]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-medium text-[#171917]">
            {stats.ordersToday}
          </p>
          <p className="mt-1 text-xs text-[#514B43]">
            Cash on Delivery pipeline
          </p>
        </div>
      </div>

      {/* Recent Orders */}
      <section className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium text-[#171917]">
            Recent COD Orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-medium uppercase tracking-[0.14em] text-[#A67C52] hover:underline"
          >
            Manage All Orders
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-sm text-[#514B43]">No orders recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D8CCBD] uppercase tracking-[0.12em] text-[#82786D]">
                <tr>
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8CCBD]/60">
                {recentOrders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-3 pr-4 font-medium text-[#171917]">
                      {ord.orderNumber}
                    </td>
                    <td className="py-3 pr-4 text-[#514B43]">
                      {ord.customerName}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="border border-[#D8CCBD] bg-[#F4EEE5] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em]">
                        {ORDER_STATUS_LABELS[ord.status]}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#171917]">
                      {formatCurrency(ord.total, settings.currency)}
                    </td>
                    <td className="py-3 text-[#82786D]">
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
