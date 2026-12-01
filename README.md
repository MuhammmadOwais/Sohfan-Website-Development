# SOHFAN — Home / Lifestyle / More

Production-ready editorial home & lifestyle e-commerce web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB Atlas (official driver)**, **Better Auth**, **Cloudinary**, **Resend + React Email**, and **Firebase Cloud Messaging**.

## Tech Stack
- **Frontend & Backend**: Next.js App Router, React, TypeScript
- **Styling**: Tailwind CSS, Lucide Icons, Custom SOHFAN Design System (`Cormorant Garamond` + `DM Sans`, Warm Ivory `#F4EEE5`, Soft Cream `#FBF9F5`, Charcoal `#1D211F`/`#20211F`, Bronze `#A67C52`)
- **Database**: MongoDB Atlas (`mongodb` official Node.js driver)
- **Authentication**: Better Auth (Email/Password + Google OAuth + Email Verification + Password Reset + RBAC)
- **Validation**: Zod + React Hook Form
- **Media**: Cloudinary (server-signed uploads in `sohfan/products/{productId}`)
- **Email**: Resend + React Email templates
- **Push Notifications**: Firebase Cloud Messaging (FCM Web Push)
- **Testing**: Vitest (Unit & Integration) + Playwright (E2E)

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `MONGODB_URI`, `BETTER_AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, `CLOUDINARY_*`, `RESEND_API_KEY`, `GOOGLE_CLIENT_*`, `FIREBASE_*`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_SETUP_SECRET`, and `CRON_SECRET`.

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Bootstrap initial Super Admin**:
   Sign up with the email matching `INITIAL_ADMIN_EMAIL`, then call:
   ```bash
   curl -X POST http://localhost:3000/api/admin/bootstrap \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@sohfan.com","secret":"<INITIAL_ADMIN_SETUP_SECRET>"}'
   ```

## Commands
- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run typecheck` — TypeScript strict check
- `npm run lint` — ESLint check
- `npm test` — Run Vitest unit & integration tests
- `npm run test:e2e` — Run Playwright E2E tests

## Documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Visual design system, database schemas, routes, RBAC matrix, roadmap
- [SECURITY.md](./SECURITY.md) — Defense-in-depth security controls
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Hosting requirements, service setup, backup & recovery
