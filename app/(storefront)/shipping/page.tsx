import type { Metadata } from "next";
import { PolicyPageView } from "@/components/layout/PolicyPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description:
    "SOHFAN nationwide US dispatch timelines from Chesterfield MO, shipping fees, and 12-digit Cash on Delivery tracking.",
  alternates: { canonical: "/shipping" },
};

export default function ShippingPage() {
  return (
    <PolicyPageView
      policyKey="shipping"
      eyebrow="CUSTOMER CARE"
      title="Shipping Policy"
    />
  );
}
