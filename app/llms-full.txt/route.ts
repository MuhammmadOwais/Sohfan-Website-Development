import { NextResponse } from "next/server";
import { getFilteredPublishedProducts } from "@/lib/db/products";
import { getSiteSettings } from "@/lib/db/settings";
import { PRODUCT_CATEGORIES } from "@/lib/constants/media";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://sohfan.com";

  const [{ products }, settings] = await Promise.all([
    getFilteredPublishedProducts({ sort: "featured" }),
    getSiteSettings(),
  ]);

  const lines: string[] = [
    "# SOHFAN — Full Storefront & Catalog Context for AI Search Engines",
    "",
    "## Brand Overview",
    `SOHFAN (${appUrl}) is a United States online e-commerce store specializing in curated home textiles, lifestyle objects, stoneware tableware, and bath & spa self-care essentials. Operated from Chesterfield 63017 MO US, SOHFAN serves shoppers across the United States in ${settings.currency} with Cash on Delivery checkout and 12-digit dispatch tracking.`,
    "",
    "## Store Policies & Operations",
    `- Headquarters: Chesterfield 63017 MO US`,
    `- Customer Care: support@sohfan.com | +1 (314) 904-9538`,
    `- Currency: ${settings.currency}`,
    `- Standard Delivery Window: ${settings.estimatedDeliveryDaysMin}–${settings.estimatedDeliveryDaysMax} business days`,
    `- Complimentary Shipping Threshold: ${formatCurrency(settings.freeShippingThreshold, settings.currency)} (Standard delivery fee: ${formatCurrency(settings.deliveryFee, settings.currency)})`,
    `- Payment Accepted: Cash on Delivery (COD)`,
    `- Return Policy: 14-day return and exchange policy for unused items in original packaging`,
    "",
    "## Collections",
    ...PRODUCT_CATEGORIES.map(
      (cat) => `- ${cat}: ${appUrl}/shop?category=${encodeURIComponent(cat)}`
    ),
    "",
    `## Live Published Catalog (${products.length} Products)`,
  ];

  if (products.length === 0) {
    lines.push(
      `No published products are currently listed in the database. Browse ${appUrl}/shop for updates.`
    );
  } else {
    for (const product of products) {
      const priceText =
        product.discountPercent > 0
          ? `${formatCurrency(product.salePrice, product.currency)} (${product.discountPercent}% off ${formatCurrency(product.price, product.currency)})`
          : formatCurrency(product.price, product.currency);
      const stockText = product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock";
      lines.push(
        `### ${product.name}`,
        `- URL: ${appUrl}/shop/${product.slug}`,
        `- Category: ${product.category}`,
        `- Price: ${priceText}`,
        `- Availability: ${stockText}`,
        `- Summary: ${product.shortDescription}`,
        product.colors.length > 0 ? `- Colors: ${product.colors.join(", ")}` : "",
        product.sizes.length > 0 ? `- Sizes: ${product.sizes.join(", ")}` : "",
        ""
      );
    }
  }

  return new NextResponse(lines.filter((l) => l !== undefined).join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
