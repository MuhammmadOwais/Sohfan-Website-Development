import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { slugify, stripHtml } from "@/lib/utils";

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
