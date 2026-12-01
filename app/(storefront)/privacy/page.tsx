import type { Metadata } from "next";
import { PolicyPageView } from "@/components/layout/PolicyPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "SOHFAN privacy, analytics transparency, and customer data protection policy.",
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
