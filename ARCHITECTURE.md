# SOHFAN — Technical Architecture & Build Specification

## 1. Visual Design System (Derived from Approved UI Reference Plates)

The SOHFAN visual identity blends editorial warmth with minimalist luxury:

### Color Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| Primary Background (Warm Ivory) | `#F4EEE5` | Global page canvas, section backdrops (~60%) |
| Secondary Background (Soft Cream) | `#FBF9F5` | Header surface, product cards, form surfaces (~20%) |
| Dark Luxury | `#20211F` | Top announcement bar, primary CTA buttons, dark editorial blocks, footer |
| Rich Charcoal | `#171917` | Display & section headings |
| Deep Charcoal | `#1D211F` | Primary body copy & product titles (`#292925` variant on cards) |
| Warm Dark Gray | `#514B43` | Secondary paragraphs, prices, metadata |
| Taupe Gray | `#82786D` | Eyebrow subtitles, muted labels, inactive wishlist icon |
| Bronze Gold | `#A67C52` | Muted champagne-bronze accent (~5%), hover CTA, active wishlist, secondary borders |
| Dark Bronze | `#795A3B` | Hover/pressed bronze controls |
| Light Bronze | `#D7C1A5` | Subtle dividers and highlights |
| Border / Divider | `#D8CCBD` | Crisp 1px hairline borders |
| White | `#FFFFFF` | Text on dark/bronze controls |

### Typography
- **Display / Editorial Serif**: `Cormorant Garamond` (500, 600)
  - Desktop: H1 `56–72px`, H2 `42–56px`, H3 `28–36px`
  - Mobile: H1 `34–42px`, H2 `30–36px`, H3 `24–28px`
- **Body / UI Sans**: `DM Sans` (400, 500)
  - Desktop: Body `15–17px` (line-height `1.65`), Product Title `16–18px`, Nav `12–14px` (`0.08em` tracking), Luxury Eyebrow `10–12px` uppercase (`0.20em` tracking)
  - Mobile: Body `14–16px`, Nav `12–13px`, Small labels `10–11px`

### Visual Layout Reference Analysis (4 Approved Plates)
1. **Home Page**:
   - Top dark announcement bar (`#20211F`) + clean 3-zone header (Left: SOHFAN emblem + `HOME / LIFESTYLE / MORE`, Center: `HOME`, `ABOUT`, `SHOP`, `CONTACT`, Right: Search, Account, Wishlist, Cart with counter).
   - Full-bleed editorial Hero slider (`01 / 03` indicator, prev/next controls) with HTML overlay text on the left and warm lifestyle interior photography on the right.
   - 4-column USP bar (Free Shipping over PKR 5,000, Cash on Delivery Available, Premium Quality, Dedicated Support).
   - **Shop by Category**: Left editorial intro + `SHOP ALL` bronze CTA, right 5-column portrait category cards (Cushions, Bedding, Throws, Decor, Tableware) with arrow links.
   - **Featured Collection** full-width editorial banner.
   - **Latest / Curated Pieces**: Dynamic product row populated directly from MongoDB (`createdAt DESC`, auto-updating when products are published in Admin).
   - **The SOHFAN Difference** dark `#20211F` split editorial block with 3 quality pillars.
   - **Customer Stories** editorial testimonial strip + **Join Our Home Story** newsletter CTA + Dark Luxury Footer (`#20211F`).
2. **Shop Page**:
   - Editorial collection hero (`SHOP OUR COLLECTION / Timeless Pieces for a Beautiful Home`).
   - Category quick-filter strip (thumbnails + arrows on desktop, horizontal circular icons on mobile).
   - Sidebar filter panel (`Category`, `Price Range`, `Color`, `Size`, `Clear Filters`) + Main grid header (`All Products (N)`, `Sort by`) + 4-col desktop / 2-col mobile product grid.
   - Product cards: `#FBF9F5` surface, top-right accessible favourite toggle (`aria-label`), product title, price/sale price + discount badge, full-width `#20211F` `Add to Cart` button (hover `#A67C52`).
   - Bottom mobile sticky navigation bar (`Home`, `Shop`, `Wishlist`, `Account`, `Cart`).
3. **About Page**:
   - Editorial Hero (`ABOUT US / More Than Just Home Essentials`) -> `Our Story` CTA.
   - Asymmetric Story section: moody branded hangtag photography left, `How SOHFAN Began` editorial copy center, 4 vertical metric counters right (`10K+ Happy Homes`, `5+ Years of Journey`, `3K+ Curated Products`, `100% Customer Satisfaction`).
   - **Our Values**: 4-column strip (`Quality`, `Comfort`, `Sustainability`, `Elegance`) with crisp Lucide outline icons.
   - **Our Mission**: Dark editorial photography section with mission statement and team quote.
4. **Contact Page**:
   - Editorial Hero (`GET IN TOUCH / We'd Love to Hear From You`).
   - 4-column contact channel strip (`Visit Our Store`, `Call Us`, `Email Us`, `WhatsApp`) collapsing into clean mobile action rows.
   - 2-column main body: Zod-validated contact form (`Let's Connect`) on left + Styled location map card (`Shop No. 12, Pearl Center, MM Alam Road, Lahore`) & support editorial block on right.

---

## 2. Technical Architecture

- **Framework**: Next.js (App Router), React, TypeScript (strict mode)
- **Rendering Strategy**: React Server Components (RSC) by default for SEO, speed, and zero client bundle bloat; Client Components strictly isolated to interactive controls (cart drawer, filter controls, forms, gallery, push opt-in, admin forms).
- **Database**: MongoDB Atlas via official `mongodb` Node.js driver (`lib/db/client.ts` with global connection pooling + `lib/db/indexes.ts` idempotent index provisioning).
- **Authentication & Sessions**: Better Auth (`better-auth` + `mongodbAdapter`) with email/password, Google OAuth, email verification, password reset, secure `httpOnly` cookies, and server-side RBAC (`CUSTOMER`, `PRODUCT_ADMIN`, `SUPER_ADMIN`).
- **Media Storage**: Cloudinary (`cloudinary` v2 SDK) with server-signed upload signatures scoped to `sohfan/products/{productId}`, strict MIME/extension/size validation, and automatic responsive delivery transformations (`f_auto,q_auto`).
- **Transactional & Marketing Email**: Resend + React Email (`@react-email/components`) with non-blocking queue/job logging (`email_jobs` collection) and retryable cron endpoint.
- **Push Notifications**: Firebase Cloud Messaging (FCM) via `firebase` (client service worker registration) and `firebase-admin` (server dispatch + stale token pruning).
- **Validation & Security**: Zod schemas shared across server routes/actions and React Hook Form; rate limiting (MongoDB-backed sliding window / token bucket + progressive auth throttling), strict security headers (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`), and server-authoritative pricing/totals/delivery calculation.

---

## 3. Database Schema Plan (MongoDB Collections & Indexes)

| Collection | Key Fields | Indexes |
| :--- | :--- | :--- |
| `user` (Better Auth + custom fields) | `_id`, `name`, `firstName`, `lastName`, `email`, `emailVerified`, `image`, `role` (`CUSTOMER` \| `PRODUCT_ADMIN` \| `SUPER_ADMIN`), `status` (`ACTIVE` \| `DISABLED`), `newsletterSubscribed`, `newsletterSubscribedAt`, `lastLoginAt`, `createdAt`, `updatedAt` | `email` (unique), `role`, `createdAt` |
| `session`, `account`, `verification` | Managed by Better Auth MongoDB adapter | `token` (unique), `userId`, `expiresAt` |
| `products` | `_id`, `slug`, `name`, `shortDescription`, `description`, `category`, `colors[]`, `sizes[]`, `images[]` (`cloudinaryPublicId`, `secureUrl`, `width`, `height`, `alt`), `price` (integer PKR), `discountPercent`, `salePrice` (server-computed), `currency`, `stock`, `published`, `featured`, `createdBy`, `createdAt`, `updatedAt` | `slug` (unique), `published` + `createdAt` (-1), `category`, `price` |
| `favourites` | `_id`, `userId`, `productId`, `createdAt` | `{ userId: 1, productId: 1 }` (unique), `userId` |
| `carts` | `_id`, `userId`, `items[]` (`productId`, `quantity`, `priceSnapshot`), `updatedAt` | `userId` (unique) |
| `orders` | `_id`, `orderNumber`, `userId`, `idempotencyKey`, `customerSnapshot` (`firstName`, `lastName`, `email`, `phone`, `address`, `postalCode`), `items[]` (`productId`, `productName`, `slug`, `imageUrl`, `quantity`, `unitPrice`, `discountPercent`, `salePrice`, `lineTotal`), `subtotal`, `discountTotal`, `deliveryFee`, `total`, `paymentMethod` (`CASH_ON_DELIVERY`), `trackingNumber` (12-digit random), `status` (`PLACED`..`DELIVERED`\|`CANCELLED`), `estimatedDeliveryDate`, `trackingEvents[]` (`status`, `note`, `timestamp`), `createdAt`, `updatedAt` | `trackingNumber` (unique), `orderNumber` (unique), `userId` + `createdAt` (-1), `idempotencyKey` (unique sparse), `status` |
| `reviews` | `_id`, `userId`, `userName`, `productId`, `rating` (1–5), `comment`, `status` (`PUBLISHED` \| `HIDDEN` \| `FLAGGED`), `createdAt`, `updatedAt` | `productId` + `createdAt` (-1), `userId`, `{ userId: 1, productId: 1 }` (unique) |
| `newsletter_subscribers` | `_id`, `email`, `userId` (nullable), `source`, `unsubscribeToken`, `subscribedAt`, `unsubscribedAt`, `createdAt`, `updatedAt` | `email` (unique), `unsubscribeToken` (unique) |
| `push_tokens` | `_id`, `userId`, `token`, `platform`, `browser`, `active`, `lastSeenAt`, `createdAt` | `token` (unique), `userId` + `active` |
| `analytics_events` | `_id`, `userId` (nullable), `sessionId`, `eventType`, `path`, `productId` (nullable), `metadata`, `timestamp` | `timestamp` (TTL retention + query), `eventType` + `timestamp`, `productId`, `userId` |
| `audit_logs` | `_id`, `actorId`, `actorRole`, `action`, `entityType`, `entityId`, `metadata`, `ip`, `userAgent`, `createdAt` | `createdAt` (-1), `actorId`, `entityType` |
| `site_settings` | `_id` (`"global"`), `currency`, `freeShippingThreshold`, `deliveryFee`, `estimatedDeliveryDaysMin`, `estimatedDeliveryDaysMax`, `policies` (`privacy`, `terms`, `shipping`, `returns`), `updatedAt` | `_id` |
| `admin_invitations` | `_id`, `email`, `firstName`, `lastName`, `role`, `tokenHash`, `invitedBy`, `expiresAt`, `acceptedAt`, `revokedAt`, `createdAt` | `tokenHash` (unique), `email` |
| `contact_messages` | `_id`, `name`, `email`, `inquiryType`, `message`, `ip`, `createdAt` | `createdAt` (-1) |
| `email_jobs` | `_id`, `type`, `to`, `subject`, `payload`, `status` (`PENDING` \| `SENT` \| `FAILED`), `attempts`, `lastError`, `nextRetryAt`, `createdAt`, `updatedAt` | `status` + `nextRetryAt`, `createdAt` (-1) |
| `rate_limits` | `_id` (`key`), `count`, `resetAt` | `resetAt` (TTL) |

---

## 4. Route Map

### Public Routes
- `/` — Home (Dynamic Latest Products, Editorial Hero, Categories, Story, Newsletter)
- `/about` — About SOHFAN
- `/contact` — Contact Form & Store Info
- `/shop` — Filterable, Sortable Catalog
- `/shop/[slug]` — Product Detail, Gallery, Reviews, Cart/Wishlist Actions
- `/privacy`, `/terms`, `/shipping`, `/returns` — Editable Policy Pages
- `/newsletter/unsubscribe` — One-click Token Unsubscribe

### Auth Routes
- `/auth/sign-in`
- `/auth/sign-up` (Live password strength meter + Newsletter opt-in)
- `/auth/forgot-password`
- `/auth/reset-password`
- `/auth/verify-email`
- `/auth/accept-invite` (Admin invitation password setup)

### Customer Account & Commerce Routes (Authenticated)
- `/cart`
- `/checkout` (Cash on Delivery only)
- `/account` (Profile, Overview, Preferences)
- `/account/favourites`
- `/account/orders`
- `/account/orders/[id]` (Order Detail + 6-Stage Tracking Timeline + 12-Digit Tracking Number)

### Admin Routes
- `/admin` — Super Admin Overview (Product Admin redirected to `/admin/products/new`)
- `/admin/products` — Product List (Super Admin)
- `/admin/products/new` — Add Product + Signed Cloudinary Upload (Super Admin + Product Admin)
- `/admin/products/[id]/edit` — Edit Product (Super Admin)
- `/admin/orders` — Order Management & Status Transitions (Super Admin only)
- `/admin/users` — Customer Directory, never exposing passwords/secrets (Super Admin only)
- `/admin/reviews` — Review Moderation (Super Admin only)
- `/admin/newsletter` — Subscriber List & Broadcast Logs (Super Admin only)
- `/admin/analytics` — Traffic, Product Views & User Activity (Super Admin only)
- `/admin/admins` — Admin Invitations & Role Management (Super Admin only)
- `/admin/audit-logs` — Security & Admin Audit Trail (Super Admin only)
- `/admin/settings` — Delivery Fees, Timeframes & Policies (Super Admin only)

---

## 5. RBAC Permission Matrix

| Capability | `CUSTOMER` | `PRODUCT_ADMIN` | `SUPER_ADMIN` |
| :--- | :---: | :---: | :---: |
| Browse Public Catalog & Reviews | Yes | Yes | Yes |
| Manage Own Cart, Favourites, Orders, Reviews | Yes | Yes | Yes |
| Access `/admin/products/new` & Create/Publish Products | No | Yes | Yes |
| Upload Product Images to Cloudinary (Signed) | No | Yes | Yes |
| View/Edit Existing Products (`/admin/products`) | No | No | Yes |
| View/Manage Orders (`/admin/orders`) | No | No | Yes |
| View Users (`/admin/users`) | No | No | Yes |
| Moderate Reviews (`/admin/reviews`) | No | No | Yes |
| View Newsletter Subscribers (`/admin/newsletter`) | No | No | Yes |
| View Analytics (`/admin/analytics`) | No | No | Yes |
| Manage Admins & Invitations (`/admin/admins`) | No | No | Yes |
| View Audit Logs (`/admin/audit-logs`) | No | No | Yes |
| Edit Site/Delivery Settings (`/admin/settings`) | No | No | Yes |

*All permissions are enforced server-side in API handlers, Server Actions, and Server Components via `lib/auth/rbac.ts`.*

---

## 6. Environment Variables

See `.env.example` for the full documented template:
- **Database**: `MONGODB_URI`, `MONGODB_DB_NAME`
- **Auth**: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- **Admin Bootstrap**: `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_SETUP_SECRET`
- **Cloudinary**: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **Resend Email**: `RESEND_API_KEY`, `EMAIL_FROM`
- **Firebase Cloud Messaging**: `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_FIREBASE_VAPID_KEY`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- **Background Jobs / Cron**: `CRON_SECRET`

---

## 7. Infrastructure Dependencies

1. **Node.js Hosting**: Next.js 16+ server runtime with HTTPS (e.g., Vercel, Railway, Render, Fly.io, or VPS with Node 20+/Nginx). Static-only hosts (GitHub Pages, S3 static) will NOT work.
2. **MongoDB Atlas**: Managed cluster (M0/M10+) with IP allowlist/TLS and automated snapshots.
3. **Cloudinary**: Account with API credentials for signed uploads and CDN transformations.
4. **Resend**: Verified sending domain + API key for transactional & newsletter emails.
5. **Google Cloud Console**: OAuth 2.0 Web Client ID & Secret with authorized callback `/api/auth/callback/google`.
6. **Firebase Project**: Web App config + VAPID key + Service Account key for FCM Web Push over HTTPS.
7. **Cron Scheduler**: External scheduler or platform cron (e.g., Vercel Cron / GitHub Actions / system cron) invoking `/api/jobs/run` with `Authorization: Bearer <CRON_SECRET>`.

---

## 8. Phased Implementation Roadmap (Phases 0–19)

- **Phase 0**: Architecture docs, Next.js + TS + Tailwind v4 + ESLint + Vitest + Playwright setup, `.env.example`
- **Phase 1**: MongoDB connection, typed models, index provisioning, site settings defaults
- **Phase 2**: Better Auth (email/password + Google OAuth + verification + reset), RBAC guards, secure admin bootstrap & invitation flow
- **Phase 3**: SOHFAN design tokens, Cormorant Garamond & DM Sans fonts, Header, Mobile Menu, Sticky Bar, Footer, UI primitives
- **Phase 4**: Home (dynamic latest products), About, Contact (form + rate limit + persistence), Legal pages
- **Phase 5**: Shop (filters, search, sort, pagination) & Product Detail (`/shop/[slug]`, gallery, SEO metadata, JSON-LD)
- **Phase 6**: Favourites (DB-backed + auth modal) & Cart (server-authoritative pricing + DB persistence)
- **Phase 7**: COD Checkout (server price/stock verification, idempotency, 12-digit CSPRNG tracking number, order creation)
- **Phase 8**: Order History & Order Tracking Timeline (`/account/orders/[id]`)
- **Phase 9**: Product Reviews & Ratings (Zod validation, rate limiting, live refresh, stats aggregation)
- **Phase 10**: Cloudinary Signed Upload API + Product Creation (`/admin/products/new`) for Super Admin & Product Admin
- **Phase 11**: Super Admin Dashboard (Products, Orders + state machine, Users, Reviews, Newsletter, Admins, Audit Logs, Settings)
- **Phase 12**: Resend + React Email templates (Welcome, Verify, Reset, Order Confirmation, Out for Delivery, Delivered, New Product, Admin Invite)
- **Phase 13**: Newsletter Subscription + Unsubscribe + Automated New-Product Broadcast Job Queue
- **Phase 14**: Firebase Cloud Messaging (Service Worker, Token Registration, Push Dispatch on Publish)
- **Phase 15**: Privacy-Aware Analytics Event Pipeline & Super Admin Activity Views
- **Phase 16**: Security Hardening (HTTP Headers, CSP, Rate Limiting, Input Sanitization, Upload/Checkout Audit)
- **Phase 17**: SEO (`sitemap.ts`, `robots.ts`, OpenGraph, JSON-LD), Accessibility & Responsive Polish
- **Phase 18**: Automated Unit, Integration & E2E Test Suite
- **Phase 19**: Production Build Verification, Deployment Guide & Final QA Audit
