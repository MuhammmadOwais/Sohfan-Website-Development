import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag, ArrowRight, Sparkles, ShieldCheck } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { getHydratedUserCart } from "@/lib/db/cart";
import { CartView } from "@/components/cart/CartView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shopping Bag",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const session = await getServerSession();

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center sm:px-6 sm:py-20">
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-7 sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4EEE5] text-[#795A3B]">
            <ShoppingBag className="h-6 w-6 stroke-[1.5]" />
          </div>
          <p className="eyebrow-label mt-4">SHOPPING BAG</p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#171917] sm:text-4xl">
            Sign In to View Your Bag
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#514B43]">
            Your SOHFAN shopping bag stays saved seamlessly across sessions and
            devices once signed in.
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-4 border-y border-[#D8CCBD]/70 py-3 text-[11px] text-[#82786D]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#A67C52]" />
              Synced across devices
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#A67C52]" />
              Cash on Delivery checkout
            </span>
          </div>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/auth/sign-in"
              className="inline-flex items-center justify-center gap-2 bg-[#4B3D30] px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#20211F]"
            >
              <span>Sign In</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/auth/sign-up"
              className="inline-flex items-center justify-center border border-[#D8CCBD] bg-white px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1D211F] transition-colors hover:border-[#795A3B]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const cart = await getHydratedUserCart(session.user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
      {/* Header + Checkout Progress Stepper */}
      <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#D8CCBD] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow-label">SOHFAN BAG</p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917] sm:text-4xl">
            Your Shopping Bag
          </h1>
        </div>

        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em]">
          <span className="font-semibold text-[#171917]">1. Bag</span>
          <span className="text-[#C5B9AA]">&rarr;</span>
          <span className="text-[#82786D]">2. Delivery &amp; COD</span>
          <span className="text-[#C5B9AA]">&rarr;</span>
          <span className="text-[#82786D]">3. Confirmed</span>
        </div>
      </div>

      <CartView initialCart={cart} />
    </div>
  );
}
