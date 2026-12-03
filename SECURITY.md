# SOHFAN Security Architecture & Hardening Policy

> Note: No web application can be claimed "100% hack-proof." SOHFAN implements **defense-in-depth** across transport, HTTP headers, authentication, authorization, validation, data storage, and operations.

## 1. Transport & HTTP Security Headers
Configured in `next.config.ts` & `proxy.ts` as real HTTP response headers (never `<meta>` tags):
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (production)
- `X-Frame-Options: DENY`
- `Content-Security-Policy`: includes `frame-ancestors 'none';`, `object-src 'none';`, `base-uri 'self';`, strict `img-src` (self, Cloudinary, Google avatars), `connect-src` (self, Cloudinary, Firebase FCM), and `script-src` without `unsafe-eval`.
- `X-Content-Type-Options: nosniff`
- `X-DNS-Prefetch-Control: off`
- `X-Permitted-Cross-Domain-Policies: none`
- `Cross-Origin-Opener-Policy: same-origin-allow-popups` (preserving Google OAuth popups)
- `Cross-Origin-Resource-Policy: same-site`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

## 1A. Edge Request Firewall & Anti-Flood (`proxy.ts`)
- Blocks automated vulnerability scanner paths (`.env`, `.git`, `wp-admin`, `wp-login`, `xmlrpc.php`, `phpmyadmin`, path traversal `../`) and exploit payloads (`<script>`, SQLi/XSS query probes, malicious tool User-Agents such as `sqlmap`/`nikto`/`nmap`) with HTTP `403`.
- Enforces a `256 KB` payload ceiling on `/api/*` requests (`413 Payload Too Large`).
- Applies 3-tier sliding-window burst rate limiting (`auth`, `api`, and global page flood returning `429` + `Retry-After`) while exempting legitimate search/AI search crawlers (`Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `Google-Extended`, `PerplexityBot`, `ClaudeBot`, `Applebot`).

## 2. Authentication & Password Security
- **Better Auth** manages salted/hashed password credentials (scrypt/argon2), `httpOnly` + `Secure` (prod) + `SameSite=Lax` cookies, and short-lived verification/reset tokens.
- Passwords require minimum 8 characters, at least 1 uppercase/lowercase letter, 1 digit, and 1 special character — validated both client-side and server-side with Zod.
- **Zero password exposure**: Passwords are never stored in plaintext, never emailed, never logged, and never serialized to Super Admin user views.
- **Admin invitations**: Time-limited SHA-256 hashed invitation tokens allow new Product Admins to set their own password directly.

## 3. Server-Side Authorization (RBAC)
Every protected API route, Server Action, and Admin/Account page validates:
1. Active authenticated session on the server.
2. Account `status === "ACTIVE"`.
3. Role permission (`canCreateProduct`, `canManageOrders`, `canViewUsers`, etc.).
4. Resource ownership (`userId === session.user.id`) for orders, cart, favourites, and reviews.

`PRODUCT_ADMIN` is restricted strictly to `/admin/products/new` and product creation/upload endpoints. All other `/admin/*` pages and `/api/admin/*` routes return `403 Forbidden`.

## 4. Commerce & Pricing Integrity
- Prices, discount percentages, sale prices, delivery fees, stock availability, and order totals are **always computed on the server** from authoritative MongoDB `products` and `site_settings` documents.
- Checkout enforces idempotency keys (`idempotencyKey`) to prevent duplicate COD orders on retries/double-clicks.
- Order status transitions follow a strict state machine (`PLACED -> CONFIRMED -> PROCESSING -> SHIPPED -> OUT_FOR_DELIVERY -> DELIVERED`, plus valid `CANCELLED` transitions).
- 12-digit tracking numbers are generated using `crypto.randomInt(100_000_000_000, 1_000_000_000_000)` with unique index collision checks.

## 5. Input Validation, CSRF, Rate Limiting & Uploads
- All API payloads are parsed with strict Zod schemas. Plain-text comments strip HTML/control characters.
- State-changing routes (`POST`, `PATCH`, `DELETE`) enforce `requireSameOrigin()` (`lib/security/csrf.ts`), validating `Origin`, `Referer`, and `Sec-Fetch-Site` headers alongside `SameSite=Lax` `httpOnly` session cookies.
- MongoDB-backed rate limiting protects sign-in, sign-up, password reset, email verification, contact form, newsletter signup, reviews, cart mutations, checkout, and admin actions, falling back fail-closed to a bounded 5,000-entry in-memory limiter if MongoDB is unreachable.
- Public forms (`/api/contact`, `/api/newsletter/subscribe`) include hidden honeypot fields (`website`) to silently drop automated spam submissions.
- Cloudinary uploads use short-lived server-generated signatures, validating MIME type (`image/jpeg`, `image/png`, `image/webp`, `image/avif`), extension, and max file size (`<= 5MB`).

## 6. Secrets & Error Handling
- Secrets reside exclusively in environment variables (never committed to git).
- Production error responses return sanitized error messages and HTTP status codes without stack traces, DB URIs, or internal paths.
