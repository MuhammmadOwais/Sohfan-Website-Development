import Link from "next/link";
import { DEFAULT_SITE_SETTINGS, getSiteSettings } from "@/lib/db/settings";

export async function PolicyPageView({
  policyKey,
  eyebrow,
  title,
}: {
  policyKey: "privacy" | "terms" | "shipping" | "returns";
  eyebrow: string;
  title: string;
}) {
  const settings = await getSiteSettings();
  const dbContent = settings.policies?.[policyKey]?.trim() || "";
  const content =
    dbContent.length >= 1500
      ? dbContent
      : DEFAULT_SITE_SETTINGS.policies[policyKey];
  const paragraphs = content.split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
      <div className="border-b border-[#D8CCBD] pb-5 sm:pb-6">
        <p className="eyebrow-label">{eyebrow}</p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#171917] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-2 text-xs text-[#82786D]">
          Last updated:{" "}
          {new Date(settings.updatedAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="mt-6 space-y-5 border border-[#D8CCBD] bg-[#FBF9F5] p-5 sm:mt-8 sm:p-10">
        {paragraphs.map((para, idx) => (
          <p
            key={idx}
            className="text-sm leading-[1.8] text-[#514B43] sm:text-[15.5px]"
          >
            {para}
          </p>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap gap-5 text-xs font-medium uppercase tracking-[0.14em] text-[#514B43] sm:mt-8">
        <Link href="/privacy" className="transition-colors hover:text-[#795A3B]">
          Privacy Policy
        </Link>
        <Link href="/terms" className="transition-colors hover:text-[#795A3B]">
          Terms &amp; Conditions
        </Link>
        <Link href="/shipping" className="transition-colors hover:text-[#795A3B]">
          Shipping Policy
        </Link>
        <Link href="/returns" className="transition-colors hover:text-[#795A3B]">
          Returns Policy
        </Link>
      </div>
    </div>
  );
}
