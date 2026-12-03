import type { Metadata } from "next";
import { PolicyPageView } from "@/components/layout/PolicyPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "SOHFAN US privacy policy, Cash on Delivery data minimization, and customer information protection standards.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <PolicyPageView
      policyKey="privacy"
      eyebrow="LEGAL & PRIVACY"
      title="Privacy Policy"
    />
  );
}
