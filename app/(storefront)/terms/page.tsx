import type { Metadata } from "next";
import { PolicyPageView } from "@/components/layout/PolicyPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "SOHFAN terms of service and Cash on Delivery purchase conditions.",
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
