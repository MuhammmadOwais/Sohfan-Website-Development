"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Truck,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useShopStore } from "@/store/use-shop-store";
import type { HydratedCartSummary } from "@/lib/db/cart";

export function CartView({
  initialCart,
}: {
  initialCart: HydratedCartSummary;
}) {
  const [cart, setCart] = useState<HydratedCartSummary>(initialCart);
  const [busyId, setBusyId] = useState<string | null>(null);
  const setCartCount = useShopStore((s) => s.setCartCount);
  const pushToast = useShopStore((s) => s.pushToast);

  async function updateQty(productId: string, quantity: number) {
    setBusyId(productId);
    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Update failed",
          description: data.error || "Could not update quantity.",
          variant: "error",
        });
        return;
      }
      setCart(data);
      setCartCount(data.totalQuantity);
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(productId: string) {
    setBusyId(productId);
    try {
      const res = await fetch(
        `/api/cart?productId=${encodeURIComponent(productId)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (res.ok) {
        setCart(data);
        setCartCount(data.totalQuantity);
        pushToast({ title: "Removed from bag", variant: "success" });
      }
    } finally {
      setBusyId(null);
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-8 text-center sm:p-14">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4EEE5] text-[#795A3B]">
          <ShoppingBag className="h-6 w-6 stroke-[1.5]" />
        </div>
        <p className="eyebrow-label mt-4">YOUR SHOPPING BAG</p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-[#171917]">
          Your Bag Is Currently Empty
        </h2>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#514B43]">
          Explore our curated cushions, throws, ceramics, and tableware to begin
          composing your space.
        </p>
        <Link
          href="/shop"
          className="mt-7 inline-flex items-center gap-2 bg-[#4B3D30] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#20211F]"
        >
          <span>Explore Collection</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  const freeShippingProgress =
    cart.freeShippingThreshold > 0
      ? Math.min(100, Math.round((cart.subtotal / cart.freeShippingThreshold) * 100))
      : 100;
  const remainingForFreeShipping = Math.max(
    0,
    cart.freeShippingThreshold - cart.subtotal
  );

  return (
    <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-10">
      {/* Items Column */}
      <div className="space-y-4 lg:col-span-8">
        {/* Mobile Complimentary Shipping Progress */}
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-4 lg:hidden">
          <div className="flex items-center gap-2 text-xs text-[#171917]">
            {cart.deliveryFee === 0 ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6A7B56]" />
            ) : (
              <Truck className="h-4 w-4 shrink-0 text-[#795A3B]" />
            )}
            <span>
              {cart.deliveryFee === 0
                ? "Complimentary studio delivery unlocked"
                : `Add ${formatCurrency(
                    remainingForFreeShipping,
                    cart.currency
                  )} more for complimentary delivery`}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden bg-[#EAE1D3]">
            <div
              className="h-full bg-[#795A3B] transition-all duration-500"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Cart Line Items */}
        <div className="divide-y divide-[#D8CCBD] border border-[#D8CCBD] bg-[#FBF9F5]">
          {cart.items.map((item) => (
            <div key={item.productId} className="p-4 sm:p-6">
              <div className="flex gap-4">
                <Link
                  href={`/shop/${item.slug}`}
                  className="relative h-24 w-20 shrink-0 overflow-hidden border border-[#D8CCBD] bg-[#EAE1D3] sm:h-28 sm:w-24"
                >
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  )}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/shop/${item.slug}`}
                        className="line-clamp-2 font-serif text-lg font-medium leading-snug text-[#171917] transition-colors hover:text-[#795A3B] sm:text-xl"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#514B43]">
                        <span>{formatCurrency(item.salePrice, item.currency)}</span>
                        {item.discountPercent > 0 && (
                          <>
                            <span className="text-[#82786D] line-through">
                              {formatCurrency(item.unitPrice, item.currency)}
                            </span>
                            <span className="bg-[#F4EEE5] px-1.5 py-0.5 text-[10px] font-medium text-[#795A3B]">
                              -{item.discountPercent}%
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={busyId === item.productId}
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="shrink-0 p-1.5 text-[#82786D] transition-colors hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Stepper & Line Subtotal */}
                  <div className="mt-3 flex items-center justify-between gap-4 pt-1">
                    <div className="flex items-center border border-[#D8CCBD] bg-white">
                      <button
                        type="button"
                        disabled={busyId === item.productId || item.quantity <= 1}
                        onClick={() => updateQty(item.productId, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="px-2.5 py-1.5 text-[#514B43] hover:text-[#171917] disabled:opacity-40 cursor-pointer sm:py-2"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[2rem] text-center text-xs font-medium text-[#1D211F]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={
                          busyId === item.productId ||
                          item.quantity >= Math.min(item.stock, 20)
                        }
                        onClick={() => updateQty(item.productId, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="px-2.5 py-1.5 text-[#514B43] hover:text-[#171917] disabled:opacity-40 cursor-pointer sm:py-2"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-[#171917] sm:text-base">
                      {formatCurrency(item.lineTotal, item.currency)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Order Summary */}
      <aside className="lg:col-span-4 lg:sticky lg:top-28">
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-5 sm:p-7">
          <p className="eyebrow-label">ORDER SUMMARY</p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[#171917]">
            Bag Totals ({cart.totalQuantity})
          </h2>

          {/* Desktop Free Shipping Progress */}
          <div className="mt-4 hidden border border-[#D8CCBD]/80 bg-white p-3.5 lg:block">
            <div className="flex items-center gap-2 text-xs text-[#171917]">
              {cart.deliveryFee === 0 ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6A7B56]" />
              ) : (
                <Truck className="h-4 w-4 shrink-0 text-[#795A3B]" />
              )}
              <span>
                {cart.deliveryFee === 0
                  ? "Complimentary studio delivery unlocked"
                  : `Add ${formatCurrency(
                      remainingForFreeShipping,
                      cart.currency
                    )} more for free shipping`}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#EAE1D3]">
              <div
                className="h-full bg-[#795A3B] transition-all duration-500"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          <dl className="mt-5 space-y-3 border-t border-[#D8CCBD] pt-4 text-sm">
            <div className="flex justify-between text-[#514B43]">
              <dt>Items Subtotal</dt>
              <dd>{formatCurrency(cart.subtotal, cart.currency)}</dd>
            </div>
            {cart.discountTotal > 0 && (
              <div className="flex justify-between text-[#795A3B]">
                <dt>Savings Applied</dt>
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
              <dt>Total (Cash on Delivery)</dt>
              <dd>{formatCurrency(cart.total, cart.currency)}</dd>
            </div>
          </dl>

          <Link
            href="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 bg-[#4B3D30] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#20211F]"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <Link
            href="/shop"
            className="mt-3 flex w-full items-center justify-center border border-[#D8CCBD] bg-white px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#514B43] transition-colors hover:border-[#795A3B] hover:text-[#171917]"
          >
            Continue Shopping
          </Link>

          <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#82786D]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#795A3B]" />
            <span>Pay in cash at your doorstep upon delivery</span>
          </p>
        </div>
      </aside>
    </div>
  );
}
