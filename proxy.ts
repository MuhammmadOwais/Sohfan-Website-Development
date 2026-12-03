import { NextRequest, NextResponse } from "next/server";

const BLOCKED_PATH_PATTERNS = [
  /\.env/i,
  /\.git/i,
  /\.svn/i,
  /\.hg/i,
  /\.aws/i,
  /\.ds_store/i,
  /\/wp-admin/i,
  /\/wp-login/i,
  /\/wp-content/i,
  /\/xmlrpc\.php/i,
  /\/phpmyadmin/i,
  /\/pma\b/i,
  /\/cgi-bin/i,
  /\/etc\/passwd/i,
  /\/actuator/i,
  /\/vendor\/phpunit/i,
  /\.(php|asp|aspx|jsp|cgi|sql|bak|old|swp)$/i,
];

const MALICIOUS_QUERY_PATTERNS = [
  /\.\.[/\\]/,
  /%2e%2e/i,
  /%00/,
  /<script/i,
  /%3cscript/i,
  /javascript:/i,
  /union\s+(all\s+)?select/i,
  /sleep\(\s*\d+\s*\)/i,
  /benchmark\s*\(/i,
];

const MALICIOUS_USER_AGENTS = [
  "sqlmap",
  "nikto",
  "nmap",
  "masscan",
  "zgrab",
  "nuclei",
  "gobuster",
  "dirbuster",
  "wfuzz",
  "hydra",
  "acunetix",
  "nessus",
  "burpsuite",
  "havij",
  "libwww-perl",
  "scrapy",
  "httrack",
];

const TRUSTED_CRAWLER_PATTERN =
  /(googlebot|bingbot|gptbot|oai-searchbot|chatgpt-user|google-extended|perplexitybot|claudebot|anthropic-ai|applebot)/i;

const MAX_API_BODY_BYTES = 256 * 1024; // 256 KB JSON limit
const MAX_BUCKETS = 5000;

interface EdgeBucket {
  count: number;
  resetAt: number;
}

const edgeRateBuckets = new Map<string, EdgeBucket>();

function extractIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "unknown";
}

function consumeEdgeBucket(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();

  if (edgeRateBuckets.size >= MAX_BUCKETS) {
    for (const [k, v] of edgeRateBuckets.entries()) {
      if (v.resetAt <= now) edgeRateBuckets.delete(k);
    }
    if (edgeRateBuckets.size >= MAX_BUCKETS) {
      const oldestKey = edgeRateBuckets.keys().next().value;
      if (oldestKey) edgeRateBuckets.delete(oldestKey);
    }
  }

  const current = edgeRateBuckets.get(key);
  if (!current || current.resetAt <= now) {
    edgeRateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  current.count += 1;
  if (current.count > limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function decodeTargetSafely(raw: string): string {
  let current = raw.replace(/\+/g, " ");
  for (let i = 0; i < 2; i++) {
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next;
    } catch {
      break;
    }
  }
  return current;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const method = request.method.toUpperCase();
  const ua = (request.headers.get("user-agent") || "").trim();
  const lowerUa = ua.toLowerCase();

  // 1. Block known vulnerability scanners and brute-force tools immediately
  if (MALICIOUS_USER_AGENTS.some((tool) => lowerUa.includes(tool))) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  // 2. Block common exploit scan paths and traversal/XSS/SQLi query probes (raw + URL-decoded)
  const decodedPath = decodeTargetSafely(pathname);
  const rawTarget = `${pathname}${search}`;
  const decodedTarget = decodeTargetSafely(rawTarget);
  if (
    BLOCKED_PATH_PATTERNS.some((rx) => rx.test(pathname) || rx.test(decodedPath)) ||
    MALICIOUS_QUERY_PATTERNS.some(
      (rx) => rx.test(rawTarget) || rx.test(decodedTarget)
    )
  ) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const isApi = pathname.startsWith("/api/");
  const isMutation =
    method === "POST" ||
    method === "PATCH" ||
    method === "DELETE" ||
    method === "PUT";

  // 3. Guard API endpoints against empty User-Agent bots & oversized bodies
  if (isApi) {
    if (isMutation && pathname !== "/api/jobs/run" && ua.length < 5) {
      return NextResponse.json(
        { error: "Automated request rejected." },
        { status: 403 }
      );
    }

    const contentLengthRaw = request.headers.get("content-length");
    if (contentLengthRaw) {
      const len = Number(contentLengthRaw);
      if (Number.isFinite(len) && len > MAX_API_BODY_BYTES) {
        return NextResponse.json(
          { error: "Request payload too large." },
          { status: 413 }
        );
      }
    }
  }

  // 4. Sliding-window edge burst rate limiting (exempting verified SEO/AI bots on GET pages)
  const ip = extractIp(request);

  if (pathname.startsWith("/api/auth/") && isMutation) {
    const authLimit = consumeEdgeBucket(`edge:auth:${ip}`, 25, 60_000);
    if (!authLimit.allowed) {
      return NextResponse.json(
        { error: "Too many authentication attempts. Please wait briefly." },
        {
          status: 429,
          headers: { "Retry-After": String(authLimit.retryAfterSec) },
        }
      );
    }
  } else if (isApi) {
    const apiLimit = consumeEdgeBucket(`edge:api:${ip}`, 90, 30_000);
    if (!apiLimit.allowed) {
      return NextResponse.json(
        { error: "Too many API requests. Slow down briefly." },
        {
          status: 429,
          headers: { "Retry-After": String(apiLimit.retryAfterSec) },
        }
      );
    }
  } else if (!TRUSTED_CRAWLER_PATTERN.test(ua)) {
    const pageLimit = consumeEdgeBucket(`edge:page:${ip}`, 180, 30_000);
    if (!pageLimit.allowed) {
      return new NextResponse("Too many requests. Please try again shortly.", {
        status: 429,
        headers: { "Retry-After": String(pageLimit.retryAfterSec) },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Run proxy on all routes except Next.js static assets & image optimizer chunks
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
