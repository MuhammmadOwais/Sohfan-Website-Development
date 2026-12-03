import { describe, it, expect, vi, afterEach } from "vitest";
import { NextRequest } from "next/server";
import * as clientMod from "@/lib/db/client";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { slugify, stripHtml } from "@/lib/utils";
import { proxy } from "@/proxy";
import { POST as postContact } from "@/app/api/contact/route";
import { POST as postNewsletter } from "@/app/api/newsletter/subscribe/route";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("CSRF Origin & Sanitization Controls", () => {
  it("allows GET requests and matching same-origin POST requests", () => {
    const getReq = new NextRequest("http://localhost:3000/api/cart", {
      method: "GET",
      headers: { origin: "https://evil.example.com" },
    });
    expect(verifyCsrfOrigin(getReq)).toBe(true);

    const sameOriginPost = new NextRequest("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "sec-fetch-site": "same-origin",
      },
    });
    expect(verifyCsrfOrigin(sameOriginPost)).toBe(true);
  });

  it("rejects cross-origin POST/PATCH/DELETE requests", () => {
    const crossSiteFetch = new NextRequest("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        "sec-fetch-site": "cross-site",
      },
    });
    expect(verifyCsrfOrigin(crossSiteFetch)).toBe(false);

    const evilOrigin = new NextRequest("http://localhost:3000/api/cart", {
      method: "PATCH",
      headers: {
        host: "localhost:3000",
        origin: "https://attacker.example.com",
      },
    });
    expect(verifyCsrfOrigin(evilOrigin)).toBe(false);

    const evilReferer = new NextRequest(
      "http://localhost:3000/api/admin/settings",
      {
        method: "PATCH",
        headers: {
          host: "localhost:3000",
          referer: "https://attacker.example.com/form",
        },
      }
    );
    expect(verifyCsrfOrigin(evilReferer)).toBe(false);
  });

  it("generates safe lowercase hyphenated slugs and strips HTML tags", () => {
    expect(slugify("Linen Cushion Cover — Sand!")).toBe(
      "linen-cushion-cover-sand"
    );
    expect(stripHtml('<img src=x onerror=alert(1)>Soft Throw')).toBe(
      "Soft Throw"
    );
  });
});

describe("Edge Firewall (proxy), Fail-Closed Rate Limit & Bot Defense", () => {
  it("blocks vulnerability scan paths, exploit queries, and scanner user-agents with 403", () => {
    const blockedUrls = [
      "http://localhost:3000/.env",
      "http://localhost:3000/.git/config",
      "http://localhost:3000/wp-login.php",
      "http://localhost:3000/xmlrpc.php",
      "http://localhost:3000/shop?q=../../etc/passwd",
      "http://localhost:3000/shop?q=%3Cscript%3Ealert(1)%3C/script%3E",
      "http://localhost:3000/shop?q=1%20UNION%20SELECT%20password",
    ];

    for (const url of blockedUrls) {
      const res = proxy(
        new NextRequest(url, {
          headers: { "user-agent": "Mozilla/5.0", "x-forwarded-for": "198.51.100.1" },
        })
      );
      expect(res.status, `Expected 403 for ${url}`).toBe(403);
    }

    for (const ua of ["sqlmap/1.7", "Mozilla/5.0 Nikto", "Nuclei - Open-source"]) {
      const res = proxy(
        new NextRequest("http://localhost:3000/", {
          headers: { "user-agent": ua, "x-forwarded-for": "198.51.100.2" },
        })
      );
      expect(res.status, `Expected 403 for UA ${ua}`).toBe(403);
    }
  });

  it("blocks empty-UA API mutations and oversized API bodies while permitting /api/jobs/run", () => {
    const emptyUaMutation = proxy(
      new NextRequest("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.3" },
      })
    );
    expect(emptyUaMutation.status).toBe(403);

    const cronMutation = proxy(
      new NextRequest("http://localhost:3000/api/jobs/run", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.4" },
      })
    );
    expect(cronMutation.status).toBe(200);

    const oversizedApi = proxy(
      new NextRequest("http://localhost:3000/api/contact", {
        method: "POST",
        headers: {
          "user-agent": "Mozilla/5.0",
          "content-length": String(300 * 1024),
          "x-forwarded-for": "198.51.100.5",
        },
      })
    );
    expect(oversizedApi.status).toBe(413);
  });

  it("allows trusted SEO & AI search crawlers and enforces 429 + Retry-After on auth bursts", () => {
    for (const botUa of [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2",
      "OAI-SearchBot/1.0",
      "PerplexityBot/1.0",
      "ClaudeBot/1.0",
    ]) {
      const res = proxy(
        new NextRequest("http://localhost:3000/", {
          headers: { "user-agent": botUa, "x-forwarded-for": "198.51.100.6" },
        })
      );
      expect(res.status, `Expected crawler ${botUa} to be allowed`).toBe(200);
    }

    for (let i = 0; i < 25; i++) {
      const okRes = proxy(
        new NextRequest("http://localhost:3000/api/auth/sign-in/email", {
          method: "POST",
          headers: {
            "user-agent": "Mozilla/5.0",
            "x-forwarded-for": "198.51.100.7",
          },
        })
      );
      expect(okRes.status).toBe(200);
    }

    const throttled = proxy(
      new NextRequest("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "user-agent": "Mozilla/5.0",
          "x-forwarded-for": "198.51.100.7",
        },
      })
    );
    expect(throttled.status).toBe(429);
    expect(throttled.headers.get("Retry-After")).toBeTruthy();
  });

  it("enforces fail-closed in-memory rate limits when database is disabled", async () => {
    vi.spyOn(clientMod, "isMongoConfigured").mockReturnValue(false);
    const key = `unit-test-rl-${Date.now()}`;

    const r1 = await consumeRateLimit(key, 2, 60);
    const r2 = await consumeRateLimit(key, 2, 60);
    const r3 = await consumeRateLimit(key, 2, 60);

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);
  });

  it("rejects cross-origin POST requests on public contact and newsletter endpoints", async () => {
    const contactRes = await postContact(
      new NextRequest("http://localhost:3000/api/contact", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          "sec-fetch-site": "cross-site",
        },
      })
    );
    expect(contactRes.status).toBe(403);

    const newsletterRes = await postNewsletter(
      new NextRequest("http://localhost:3000/api/newsletter/subscribe", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "https://evil.example.com",
        },
      })
    );
    expect(newsletterRes.status).toBe(403);
  });
});
