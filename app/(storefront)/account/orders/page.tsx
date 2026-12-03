import type { Metadata } from "next";
import Link from "next/link";
import { Package, ArrowRight } from "lucide-react";
import { requireAuthenticatedPage } from "@/lib/auth/session";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { ORDER_STATUS_LABELS } from "@/lib/orders/status";
import { syncOrdersListTimeProgress } from "@/lib/orders/auto-progress";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Orders",
};

export default async function CustomerOrdersPage() {
  const user = await requireAuthenticatedPage("/auth/sign-in");

  const rawOrders = isMongoConfigured()
    ? await (await collections.orders())
        .find({ userId: user.id })
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray()
    : [];

  const orders = await syncOrdersListTimeProgress(rawOrders);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between border-b border-[#D8CCBD] pb-4">
        <div>
          <p className="eyebrow-label">ACCOUNT / ORDERS</p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917] sm:text-4xl">
            Order History
          </h1>
        </div>
        <Link
          href="/account"
          className="text-xs font-medium uppercase tracking-[0.14em] text-[#514B43] hover:text-[#A67C52]"
        >
          Back to Account
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-12 text-center">
          <Package className="mx-auto h-9 w-9 stroke-[1.4] text-[#A67C52]" />
          <h2 className="mt-4 font-serif text-2xl font-medium text-[#171917]">
            No Orders Yet
          </h2>
          <p className="mt-2 text-sm text-[#514B43]">
            Once you place a Cash on Delivery order, your 12-digit tracking
            number and status timeline will appear here.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 bg-[#20211F] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white"
          >
            <span>Explore Shop</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={String(order._id)}
              className="flex flex-col justify-between gap-4 border border-[#D8CCBD] bg-[#FBF9F5] p-6 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-serif text-xl font-medium text-[#171917]">
                    {order.orderNumber}
                  </span>
                  <span className="border border-[#A67C52]/60 bg-[#F4EEE5] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#795A3B]">
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>
                <p className="text-xs text-[#514B43]">
                  Tracking #:{" "}
                  <span className="font-mono font-medium text-[#171917]">
                    {order.trackingNumber}
                  </span>{" "}
                  &middot;{" "}
                  {new Date(order.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <p className="text-xs text-[#82786D]">
                  {order.items.length}{" "}
                  {order.items.length === 1 ? "item" : "items"} &middot; Cash on
                  Delivery
                </p>
              </div>

              <div className="flex items-center justify-between gap-6 sm:justify-end">
                <span className="text-base font-medium text-[#171917]">
                  {formatCurrency(order.total, order.currency)}
                </span>
                <Link
                  href={`/account/orders/${String(order._id)}`}
                  className="inline-flex items-center gap-2 bg-[#20211F] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white hover:bg-[#A67C52]"
                >
                  <span>Track Order</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
