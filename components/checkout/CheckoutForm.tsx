"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowRight,
  Banknote,
  ShieldCheck,
  Truck,
  CheckCircle2,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validation/schemas";
import { useShopStore } from "@/store/use-shop-store";
import type { HydratedCartSummary } from "@/lib/db/cart";

export function CheckoutForm({
  cart,
  defaultFirstName,
  defaultLastName,
  defaultEmail,
  estimatedWindow,
}: {
  cart: HydratedCartSummary;
  defaultFirstName: string;
  defaultLastName: string;
  defaultEmail: string;
  estimatedWindow: string;
}) {
  const router = useRouter();
  const setCartCount = useShopStore((s) => s.setCartCount);
  const pushToast = useShopStore((s) => s.pushToast);

  const idempotencyKeyRef = useRef("");

  const [firstName, setFirstName] = useState(defaultFirstName);
  const [lastName, setLastName] = useState(defaultLastName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `shf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    const parsed = checkoutSchema.safeParse({
      firstName,
      lastName,
      email,
      phone,
      address,
      postalCode,
      idempotencyKey: idempotencyKeyRef.current,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please complete all fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to place order.");
        return;
      }

      setCartCount(0);
      pushToast({
        title: "Order Confirmed",
        description: `Tracking #${data.trackingNumber}`,
        variant: "success",
      });
      router.push(`/account/orders/${data.orderId}?confirmed=1`);
      router.refresh();
    } catch {
      setError("Network error while placing your order. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-10"
    >
      {/* Left Delivery & Payment Steps */}
      <div className="space-y-6 lg:col-span-7">
        {/* Step 01 & 02: Recipient & Destination */}
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#D8CCBD]/70 pb-4">
            <div>
              <p className="eyebrow-label">STEP 01 · DELIVERY INFORMATION</p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-[#171917]">
                Recipient &amp; Shipping Address
              </h2>
            </div>
            <Truck className="hidden h-5 w-5 text-[#A67C52] sm:block" />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="co-first"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
              >
                First Name *
              </label>
              <input
                id="co-first"
                type="text"
                required
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:px-4 sm:py-3"
              />
            </div>

            <div>
              <label
                htmlFor="co-last"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
              >
                Last Name *
              </label>
              <input
                id="co-last"
                type="text"
                required
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:px-4 sm:py-3"
              />
            </div>

            <div>
              <label
                htmlFor="co-email"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
              >
                Email Address *
              </label>
              <input
                id="co-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:px-4 sm:py-3"
              />
            </div>

            <div>
              <label
                htmlFor="co-phone"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
              >
                Phone Number *
              </label>
              <input
                id="co-phone"
                type="tel"
                required
                placeholder="+1 (314) 555-0198"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:px-4 sm:py-3"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="co-address"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
              >
                Street Address &amp; City *
              </label>
              <input
                id="co-address"
                type="text"
                required
                placeholder="Street address, apartment or suite, city, state"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:px-4 sm:py-3"
              />
            </div>

            <div>
              <label
                htmlFor="co-postal"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
              >
                Postal Code / ZIP *
              </label>
              <input
                id="co-postal"
                type="text"
                required
                placeholder="63017"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:px-4 sm:py-3"
              />
            </div>
          </div>
        </div>

        {/* Step 02: Payment Method — Cash on Delivery ONLY */}
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#D8CCBD]/70 pb-4">
            <div>
              <p className="eyebrow-label">STEP 02 · PAYMENT SETTLEMENT</p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-[#171917]">
                Cash on Delivery
              </h2>
            </div>
            <Banknote className="hidden h-5 w-5 text-[#A67C52] sm:block" />
          </div>

          <div className="mt-5 flex items-start gap-3.5 border border-[#795A3B] bg-[#F4EEE5] p-4 sm:p-5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#795A3B]" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[#171917]">
                  Cash on Delivery (Selected)
                </p>
                <span className="bg-white px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#795A3B]">
                  No Card Needed
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#514B43]">
                Pay{" "}
                <strong className="font-medium text-[#171917]">
                  {formatCurrency(cart.total, cart.currency)}
                </strong>{" "}
                directly to our courier when your parcel arrives. Estimated
                delivery: {estimatedWindow}. Includes a unique 12-digit
                tracking number upon confirmation.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sticky Order Summary with Thumbnails */}
      <aside className="lg:col-span-5 lg:sticky lg:top-28">
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5 sm:p-7">
          <p className="eyebrow-label">ORDER SUMMARY</p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[#171917]">
            Review Your Pieces ({cart.totalQuantity})
          </h2>

          <ul className="mt-4 divide-y divide-[#D8CCBD] border-t border-[#D8CCBD]">
            {cart.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden border border-[#D8CCBD] bg-[#EAE1D3]">
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base font-medium text-[#171917]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#82786D]">
                      Qty: {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-medium text-[#1D211F]">
                  {formatCurrency(item.lineTotal, item.currency)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2.5 border-t border-[#D8CCBD] pt-4 text-sm">
            <div className="flex justify-between text-[#514B43]">
              <dt>Items Subtotal</dt>
              <dd>{formatCurrency(cart.subtotal, cart.currency)}</dd>
            </div>
            {cart.discountTotal > 0 && (
              <div className="flex justify-between text-[#795A3B]">
                <dt>Discount Saved</dt>
                <dd>-{formatCurrency(cart.discountTotal, cart.currency)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#514B43]">
              <dt>Studio Delivery</dt>
              <dd
                className={
                  cart.deliveryFee === 0 ? "font-medium text-[#6A7B56]" : ""
                }
              >
                {cart.deliveryFee === 0
                  ? "Complimentary"
                  : formatCurrency(cart.deliveryFee, cart.currency)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[#D8CCBD] pt-3.5 text-base font-semibold text-[#171917]">
              <dt>Final Total (COD)</dt>
              <dd>{formatCurrency(cart.total, cart.currency)}</dd>
            </div>
          </dl>

          {error && (
            <p
              role="alert"
              className="mt-4 border border-red-200 bg-red-50/80 px-3.5 py-2 text-xs font-medium text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 bg-[#4B3D30] px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#20211F] disabled:opacity-60 cursor-pointer"
          >
            <span>
              {submitting
                ? "Confirming Order..."
                : `Place COD Order — ${formatCurrency(cart.total, cart.currency)}`}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#82786D]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#795A3B]" />
            <span>Prices &amp; delivery fees verified securely on server</span>
          </p>
        </div>
      </aside>
    </form>
  );
}
