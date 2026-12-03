import type { Metadata } from "next";
import Link from "next/link";
import {
  Heart,
  Package,
  ShoppingBag,
  Shield,
  CheckCircle2,
  Clock,
  ArrowRight,
} from "lucide-react";
import { requireAuthenticatedPage } from "@/lib/auth/session";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { canAccessAdminArea } from "@/lib/auth/rbac";
import { AccountPreferences } from "@/components/account/AccountPreferences";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await requireAuthenticatedPage("/auth/sign-in");

  let orderCount = 0;
  let favCount = 0;
  let pushActive = false;

  if (isMongoConfigured()) {
    const [ordersCol, favsCol, pushCol] = await Promise.all([
      collections.orders(),
      collections.favourites(),
      collections.pushTokens(),
    ]);
    const [oc, fc, pt] = await Promise.all([
      ordersCol.countDocuments({ userId: user.id }),
      favsCol.countDocuments({ userId: user.id }),
      pushCol.findOne({ userId: user.id, active: true }),
    ]);
    orderCount = oc;
    favCount = fc;
    pushActive = Boolean(pt);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#D8CCBD] pb-4">
        <div>
          <p className="eyebrow-label">CUSTOMER ACCOUNT</p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917] sm:text-4xl">
            Welcome, {user.firstName || user.name || "Guest"}
          </h1>
        </div>

        {canAccessAdminArea(user.role) && (
          <Link
            href={
              user.role === "PRODUCT_ADMIN" ? "/admin/products/new" : "/admin"
            }
            className="inline-flex items-center gap-2 bg-[#A67C52] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#795A3B]"
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Open Admin Studio</span>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profile Summary */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
            <p className="eyebrow-label">PROFILE DETAILS</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-[0.12em] text-[#82786D]">
                  Full Name
                </dt>
                <dd className="mt-0.5 font-medium text-[#171917]">
                  {`${user.firstName} ${user.lastName}`.trim() || user.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.12em] text-[#82786D]">
                  Email Address
                </dt>
                <dd className="mt-0.5 text-[#1D211F]">{user.email}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.12em] text-[#82786D]">
                  Verification Status
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium">
                  {user.emailVerified ? (
                    <span className="inline-flex items-center gap-1 text-[#2C5E3B]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#A67C52]">
                      <Clock className="h-3.5 w-3.5" />
                      Pending Verification
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Link
              href="/account/orders"
              className="border border-[#D8CCBD] bg-[#FBF9F5] p-5 transition-colors hover:border-[#A67C52]"
            >
              <Package className="h-5 w-5 text-[#A67C52]" />
              <p className="mt-3 font-serif text-2xl font-medium text-[#171917]">
                {orderCount}
              </p>
              <p className="mt-0.5 flex items-center justify-between text-xs uppercase tracking-[0.12em] text-[#514B43]">
                <span>Orders</span>
                <ArrowRight className="h-3 w-3" />
              </p>
            </Link>

            <Link
              href="/account/favourites"
              className="border border-[#D8CCBD] bg-[#FBF9F5] p-5 transition-colors hover:border-[#A67C52]"
            >
              <Heart className="h-5 w-5 text-[#A67C52]" />
              <p className="mt-3 font-serif text-2xl font-medium text-[#171917]">
                {favCount}
              </p>
              <p className="mt-0.5 flex items-center justify-between text-xs uppercase tracking-[0.12em] text-[#514B43]">
                <span>Favourites</span>
                <ArrowRight className="h-3 w-3" />
              </p>
            </Link>
          </div>

          <Link
            href="/cart"
            className="flex items-center justify-between border border-[#D8CCBD] bg-[#FBF9F5] p-5 transition-colors hover:border-[#A67C52]"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-5 w-5 text-[#A67C52]" />
              <span className="text-sm font-medium text-[#171917]">
                View Shopping Bag
              </span>
            </div>
            <ArrowRight className="h-4 w-4 text-[#A67C52]" />
          </Link>
        </div>

        {/* Preferences */}
        <div className="lg:col-span-7">
          <AccountPreferences
            email={user.email}
            emailVerified={user.emailVerified}
            initialNewsletter={user.newsletterSubscribed}
            initialPushActive={pushActive}
          />
        </div>
      </div>
    </div>
  );
}
