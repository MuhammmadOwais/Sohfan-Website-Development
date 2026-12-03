import type { Metadata } from "next";
import { PolicyPageView } from "@/components/layout/PolicyPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "SOHFAN LLC terms of service and Cash on Delivery storefront purchase conditions for United States shoppers.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PolicyPageView
      policyKey="terms"
      eyebrow="LEGAL"
      title="Terms & Conditions"
    />
  );
}
