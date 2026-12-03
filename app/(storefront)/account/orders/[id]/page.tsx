import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import { CheckCircle2, Circle, PackageCheck, MapPin } from "lucide-react";
import { requireAuthenticatedPage } from "@/lib/auth/session";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import {
  ORDER_STATUS_LABELS,
  ORDER_TIMELINE_STEPS,
} from "@/lib/orders/status";
import { syncOrderTimeProgress } from "@/lib/orders/auto-progress";
import { formatCurrency } from "@/lib/utils";
import { isSuperAdmin } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Tracking",
};

export default async function OrderDetailTrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ confirmed?: string }>;
}) {
  const user = await requireAuthenticatedPage("/auth/sign-in");
  const { id } = await params;
  const { confirmed } = await searchParams;

  if (!isMongoConfigured()) notFound();

  const ordersCol = await collections.orders();
  const query = ObjectId.isValid(id)
    ? { $or: [{ _id: id }, { _id: new ObjectId(id) as unknown as string }] }
    : { _id: id };
  const rawOrder = await ordersCol.findOne(query);

  if (!rawOrder) notFound();
  if (rawOrder.userId !== user.id && !isSuperAdmin(user.role)) {
    notFound();
  }

  const order = await syncOrderTimeProgress(rawOrder);

  const eventMap = new Map(
    (order.trackingEvents || []).map((ev) => [ev.status, ev])
  );
  const currentStepIndex = ORDER_TIMELINE_STEPS.indexOf(order.status);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {confirmed === "1" && (
        <div className="mb-8 border border-[#A67C52] bg-[#FBF9F5] p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <PackageCheck className="mt-1 h-7 w-7 shrink-0 text-[#A67C52]" />
            <div>
              <p className="eyebrow-label">ORDER CONFIRMED</p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-[#171917] sm:text-3xl">
                Thank You, {order.customerSnapshot.firstName}
              </h2>
              <p className="mt-2 text-sm text-[#514B43]">
                Your Cash on Delivery order{" "}
                <strong>{order.orderNumber}</strong> has been placed. Save your
                12-digit tracking number:{" "}
                <strong className="font-mono text-[#171917]">
                  {order.trackingNumber}
                </strong>
                . Estimated arrival:{" "}
                <strong>
                  {new Date(order.estimatedDeliveryDate).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric", year: "numeric" }
                  )}
                </strong>
                .
              </p>
              <a
                href="#tracking-timeline"
                className="mt-4 inline-block bg-[#20211F] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#A67C52]"
              >
                Track Order
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#D8CCBD] pb-4">
        <div>
          <p className="eyebrow-label">ORDER TRACKING</p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917] sm:text-4xl">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-[#514B43]">
            12-Digit Tracking Number:{" "}
            <span className="font-mono font-semibold text-[#171917]">
              {order.trackingNumber}
            </span>
          </p>
        </div>

        <Link
          href="/account/orders"
          className="text-xs font-medium uppercase tracking-[0.14em] text-[#514B43] hover:text-[#A67C52]"
        >
          All Orders
        </Link>
      </div>

      {/* Status Timeline */}
      <section
        id="tracking-timeline"
        className="border border-[#D8CCBD] bg-[#FBF9F5] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8CCBD] pb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#82786D]">
              Current Status
            </p>
            <p className="mt-0.5 font-serif text-2xl font-medium text-[#171917]">
              {ORDER_STATUS_LABELS[order.status]}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs uppercase tracking-[0.14em] text-[#82786D]">
              Estimated Delivery
            </p>
            <p className="mt-0.5 text-sm font-medium text-[#171917]">
              {order.status === "CANCELLED"
                ? "Cancelled"
                : new Date(order.estimatedDeliveryDate).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric", year: "numeric" }
                  )}
            </p>
          </div>
        </div>

        {order.status === "CANCELLED" ? (
          <p className="mt-5 text-sm text-red-700">
            This order was cancelled on{" "}
            {new Date(order.updatedAt).toLocaleString("en-US")}.
          </p>
        ) : (
          <ol className="mt-6 space-y-5">
            {ORDER_TIMELINE_STEPS.map((step, idx) => {
              const ev = eventMap.get(step);
              const completed =
                Boolean(ev) || (currentStepIndex >= 0 && idx <= currentStepIndex);

              return (
                <li key={step} className="flex items-start gap-4">
                  <div className="mt-0.5">
                    {completed ? (
                      <CheckCircle2 className="h-5 w-5 text-[#A67C52]" />
                    ) : (
                      <Circle className="h-5 w-5 text-[#D8CCBD]" />
                    )}
                  </div>
                  <div className="flex-1 border-b border-[#D8CCBD]/50 pb-4 last:border-b-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className={`text-sm font-medium ${
                          completed ? "text-[#171917]" : "text-[#82786D]"
                        }`}
                      >
                        {ORDER_STATUS_LABELS[step]}
                      </p>
                      {ev?.timestamp && (
                        <time className="text-xs text-[#82786D]">
                          {new Date(ev.timestamp).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </time>
                      )}
                    </div>
                    {ev?.note && (
                      <p className="mt-1 text-xs text-[#514B43]">{ev.note}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Details & Items */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6 lg:col-span-7">
          <h2 className="font-serif text-2xl font-medium text-[#171917]">
            Ordered Items
          </h2>
          <ul className="mt-4 divide-y divide-[#D8CCBD]">
            {order.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div>
                  <Link
                    href={`/shop/${item.slug}`}
                    className="font-medium text-[#1D211F] hover:text-[#A67C52]"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-[#82786D]">
                    Qty {item.quantity} &times;{" "}
                    {formatCurrency(item.salePrice, order.currency)}
                  </p>
                </div>
                <span className="font-medium text-[#171917]">
                  {formatCurrency(item.lineTotal, order.currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
            <h2 className="font-serif text-xl font-medium text-[#171917]">
              Delivery Address
            </h2>
            <div className="mt-3 flex items-start gap-2.5 text-xs leading-relaxed text-[#514B43]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A67C52]" />
              <div>
                <p className="font-medium text-[#171917]">
                  {order.customerSnapshot.firstName}{" "}
                  {order.customerSnapshot.lastName}
                </p>
                <p>{order.customerSnapshot.address}</p>
                <p>Postal Code: {order.customerSnapshot.postalCode}</p>
                <p>{order.customerSnapshot.phone}</p>
              </div>
            </div>
          </div>

          <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
            <h2 className="font-serif text-xl font-medium text-[#171917]">
              Payment Summary
            </h2>
            <dl className="mt-3 space-y-2 text-xs text-[#514B43]">
              <div className="flex justify-between">
                <dt>Payment Method</dt>
                <dd className="font-medium text-[#171917]">Cash on Delivery</dd>
              </div>
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatCurrency(order.subtotal, order.currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery Fee</dt>
                <dd>
                  {order.deliveryFee === 0
                    ? "Complimentary"
                    : formatCurrency(order.deliveryFee, order.currency)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#D8CCBD] pt-2 text-sm font-semibold text-[#171917]">
                <dt>Total</dt>
                <dd>{formatCurrency(order.total, order.currency)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
