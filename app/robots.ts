import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const publicAllow = [
    "/",
    "/about",
    "/contact",
    "/shop",
    "/privacy",
    "/terms",
    "/shipping",
    "/returns",
    "/llms.txt",
    "/llms-full.txt",
  ];

  const privateDisallow = [
    "/admin",
    "/account",
    "/cart",
    "/checkout",
    "/api",
    "/auth",
    "/newsletter",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: publicAllow,
        disallow: privateDisallow,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "Google-Extended",
          "PerplexityBot",
          "ClaudeBot",
          "anthropic-ai",
          "Applebot-Extended",
        ],
        allow: publicAllow,
        disallow: privateDisallow,
      },
    ],
    sitemap: `${appUrl}/sitemap.xml`,
    host: appUrl,
  };
}
