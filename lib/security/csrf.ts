import { NextRequest, NextResponse } from "next/server";

/**
 * Verifies same-origin CSRF constraints on state-changing requests.
 * Rejects mismatched Origin/Referer headers or explicit cross-site Fetch Metadata.
 */
export function verifyCsrfOrigin(req: NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return false;
  }

  const allowedHosts = new Set<string>();
  const reqHost = req.headers.get("host");
  if (reqHost) allowedHosts.add(reqHost.toLowerCase());

  try {
    const urlHost = new URL(req.url).host;
    if (urlHost) allowedHosts.add(urlHost.toLowerCase());
  } catch {
    // ignore malformed URL
  }

  if (process.env.NEXT_PUBLIC_APP_URL) {
    try {
      allowedHosts.add(
        new URL(process.env.NEXT_PUBLIC_APP_URL).host.toLowerCase()
      );
    } catch {
      // ignore invalid env URL
    }
  }

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return allowedHosts.has(originHost);
    } catch {
      return false;
    }
  }

  const referer = req.headers.get("referer");
  if (referer) {
    try {
      const refHost = new URL(referer).host.toLowerCase();
      return allowedHosts.has(refHost);
    } catch {
      return false;
    }
  }

  return true;
}

export function requireSameOrigin(req: NextRequest): NextResponse | null {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 }
    );
  }
  return null;
}
