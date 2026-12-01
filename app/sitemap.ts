import type { MetadataRoute } from "next";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${appUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${appUrl}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${appUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${appUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${appUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${appUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${appUrl}/shipping`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${appUrl}/returns`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];

  if (!isMongoConfigured()) {
    return staticRoutes;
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
      priority: 0.8,
    }));

    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
