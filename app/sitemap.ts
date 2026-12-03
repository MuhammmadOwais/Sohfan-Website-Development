import type { MetadataRoute } from "next";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { PRODUCT_CATEGORIES } from "@/lib/constants/media";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${appUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${appUrl}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${appUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${appUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${appUrl}/shipping`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${appUrl}/returns`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${appUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.35 },
    { url: `${appUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.35 },
    { url: `${appUrl}/llms.txt`, lastModified: now, changeFrequency: "weekly", priority: 0.4 },
    { url: `${appUrl}/llms-full.txt`, lastModified: now, changeFrequency: "daily", priority: 0.4 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = PRODUCT_CATEGORIES.map((cat) => ({
    url: `${appUrl}/shop?category=${encodeURIComponent(cat)}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  if (!isMongoConfigured()) {
    return [...staticRoutes, ...categoryRoutes];
  }

  try {
    const col = await collections.products();
    const products = await col
      .find({ published: true })
      .project<{ slug: string; updatedAt?: Date }>({ slug: 1, updatedAt: 1 })
      .limit(1000)
      .toArray();

    const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${appUrl}/shop/${p.slug}`,
      lastModified: p.updatedAt || now,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch {
    return [...staticRoutes, ...categoryRoutes];
  }
}
