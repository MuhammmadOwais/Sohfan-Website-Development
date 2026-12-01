import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/contact", "/shop", "/privacy", "/terms", "/shipping", "/returns"],
        disallow: ["/admin", "/account", "/cart", "/checkout", "/api", "/auth"],
      },
    ],
    sitemap: `${appUrl}/sitemap.xml`,
  };
}
