# SOHFAN — Production Deployment, Hosting & Recovery Guide

## 1. Hosting Runtime Requirements
SOHFAN is a full-stack **Next.js App Router** application with server-side database queries, authentication sessions, signed uploads, transactional email dispatching, and API routes.

**Required hosting capabilities:**
- Node.js 20+ server runtime (`next start` or serverless/edge-free Node runtime)
- Mandatory HTTPS (required for `Secure` auth cookies, HSTS, and Firebase Web Push service workers)
- Encrypted environment variable storage
- Cron/scheduled HTTP trigger capability calling `POST /api/jobs/run` every 5–15 minutes with `Authorization: Bearer <CRON_SECRET>`

> Static-only hosting (GitHub Pages, AWS S3 static export, Netlify static-only) is **NOT supported** and will not function.

Recommended platforms: **Vercel**, **Railway**, **Render**, or a managed **VPS (Node 20 + PM2 + Nginx + Certbot TLS)**.

## 2. External Service Provisioning
1. **MongoDB Atlas**:
   - Create an M0/M10+ cluster with TLS enabled.
   - Create a least-privilege database user (`readWrite` on `sohfan` database only).
   - Restrict Network Access to your hosting provider egress IPs.
   - Run `npx tsx scripts/init-db.ts` or hit health/init on first boot to verify indexes.
2. **Google OAuth**:
   - In Google Cloud Console -> APIs & Services -> Credentials -> OAuth 2.0 Client ID.
   - Authorized JavaScript origins: `https://yourdomain.com`
   - Authorized redirect URI: `https://yourdomain.com/api/auth/callback/google`
3. **Cloudinary**:
   - Copy Cloud Name, API Key, and API Secret (server-only).
   - Product uploads are signed server-side and placed inside `sohfan/products/{productId}`.
4. **Resend**:
   - Verify your sending domain (SPF, DKIM, DMARC) and set `EMAIL_FROM`.
5. **Firebase Cloud Messaging (FCM)**:
   - Create a Firebase project, enable Cloud Messaging, generate Web Push VAPID key, and create a Service Account JSON for `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`.
6. **Super Admin Bootstrap**:
   - Set `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_SETUP_SECRET` in production environment variables.
   - Execute a one-time `POST /api/admin/bootstrap` request after signing up with that email (or directly via CLI script), then remove or rotate `INITIAL_ADMIN_SETUP_SECRET`.

## 3. Backup & Disaster Recovery Strategy
- **MongoDB Atlas**: Enable Continuous Cloud Backup / Daily Automated Snapshots with 7–30 day point-in-time recovery. Test restores quarterly to a staging database.
- **Cloudinary Media**: Enable Cloudinary Auto-Backup to an S3/GCS bucket or periodic asset manifest export so product photography can be restored if deleted.
- **Secrets**: Store a sealed copy of `.env` credentials in an encrypted password manager / cloud KMS (AWS Secrets Manager, 1Password, Doppler). Never store backups in Git.
- **Deployment Rollback**: Keep immutable build artifacts/releases on Vercel/Railway/Docker so any regression can be rolled back instantaneously to the previous healthy release.
