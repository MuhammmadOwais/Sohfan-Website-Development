import type { Metadata } from "next";
import { PolicyPageView } from "@/components/layout/PolicyPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "SOHFAN dispatch timelines, delivery fees, and 12-digit order tracking.",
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
