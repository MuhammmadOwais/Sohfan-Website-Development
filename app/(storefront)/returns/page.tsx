import type { Metadata } from "next";
import { PolicyPageView } from "@/components/layout/PolicyPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Returns Policy",
  description: "SOHFAN 14-day return and exchange guidelines.",
};

export default function ReturnsPage() {
  return (
    <PolicyPageView
      policyKey="returns"
      eyebrow="CUSTOMER CARE"
      title="Returns & Exchanges"
    />
  );
}
