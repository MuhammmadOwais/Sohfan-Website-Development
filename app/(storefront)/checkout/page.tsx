import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { requireAuthenticatedPage } from "@/lib/auth/session";
import { getHydratedUserCart } from "@/lib/db/cart";
import { getSiteSettings } from "@/lib/db/settings";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout (Cash on Delivery)",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const user = await requireAuthenticatedPage("/auth/sign-in");
  const [cart, settings] = await Promise.all([
    getHydratedUserCart(user.id),
    getSiteSettings(),
  ]);

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center sm:px-6 sm:py-20">
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-8 sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4EEE5] text-[#795A3B]">
            <ShoppingBag className="h-6 w-6 stroke-[1.5]" />
          </div>
          <p className="eyebrow-label mt-4">CHECKOUT</p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#171917]">
            Your Bag Is Empty
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#514B43]">
            Add pieces from our collection before proceeding to Cash on Delivery
            checkout.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-[#4B3D30] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#20211F]"
          >
            Browse Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#D8CCBD] pb-5 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/cart"
            className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#82786D] transition-colors hover:text-[#795A3B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Shopping Bag</span>
          </Link>
          <h1 className="font-serif text-3xl font-medium text-[#171917] sm:text-4xl">
            Cash on Delivery Checkout
          </h1>
        </div>

        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em]">
          <Link href="/cart" className="text-[#82786D] hover:text-[#795A3B]">
            1. Bag
          </Link>
          <span className="text-[#C5B9AA]">&rarr;</span>
          <span className="font-semibold text-[#171917]">
            2. Delivery &amp; COD
          </span>
          <span className="text-[#C5B9AA]">&rarr;</span>
          <span className="text-[#82786D]">3. Confirmed</span>
        </div>
      </div>

      <CheckoutForm
        cart={cart}
        defaultFirstName={user.firstName}
        defaultLastName={user.lastName}
        defaultEmail={user.email}
        estimatedWindow={`${settings.estimatedDeliveryDaysMin}–${settings.estimatedDeliveryDaysMax} business days`}
      />
    </div>
  );
}
