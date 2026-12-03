import { collections } from "./collections";
import { isMongoConfigured } from "./client";

function ignoreExistingIndexConflict(p: Promise<string>): Promise<string | void> {
  return p.catch((err: unknown) => {
    const code = (err as { code?: number })?.code;
    if (code === 85 || code === 86) return;
    throw err;
  });
}

async function createAllIndexes(): Promise<void> {
  const [
    products,
    favourites,
    carts,
    orders,
    reviews,
    newsletter,
    pushTokens,
    analytics,
    auditLogs,
    adminInvitations,
    emailJobs,
    rateLimits,
    users,
  ] = await Promise.all([
    collections.products(),
    collections.favourites(),
    collections.carts(),
    collections.orders(),
    collections.reviews(),
    collections.newsletter(),
    collections.pushTokens(),
    collections.analytics(),
    collections.auditLogs(),
    collections.adminInvitations(),
    collections.emailJobs(),
    collections.rateLimits(),
    collections.users(),
  ]);

  await Promise.all(
    [
      // Users (Better Auth may pre-create user_email_uidx)
      users.createIndex({ email: 1 }, { unique: true }),
      users.createIndex({ role: 1, createdAt: -1 }),

      // Products
      products.createIndex({ slug: 1 }, { unique: true }),
      products.createIndex({ published: 1, createdAt: -1 }),
      products.createIndex({ category: 1, published: 1 }),
      products.createIndex({ price: 1 }),

      // Favourites
      favourites.createIndex({ userId: 1, productId: 1 }, { unique: true }),
      favourites.createIndex({ userId: 1, createdAt: -1 }),

      // Carts
      carts.createIndex({ userId: 1 }, { unique: true }),

      // Orders
      orders.createIndex({ trackingNumber: 1 }, { unique: true }),
      orders.createIndex({ orderNumber: 1 }, { unique: true }),
      orders.createIndex({ idempotencyKey: 1 }, { unique: true, sparse: true }),
      orders.createIndex({ userId: 1, createdAt: -1 }),
      orders.createIndex({ status: 1, createdAt: -1 }),

      // Reviews
      reviews.createIndex({ productId: 1, status: 1, createdAt: -1 }),
      reviews.createIndex({ userId: 1, productId: 1 }, { unique: true }),
      reviews.createIndex({ createdAt: -1 }),

      // Newsletter
      newsletter.createIndex({ email: 1 }, { unique: true }),
      newsletter.createIndex({ unsubscribeToken: 1 }, { unique: true }),

      // Push tokens
      pushTokens.createIndex({ token: 1 }, { unique: true }),
      pushTokens.createIndex({ userId: 1, active: 1 }),

      // Analytics (180-day TTL retention)
      analytics.createIndex({ timestamp: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 }),
      analytics.createIndex({ eventType: 1, timestamp: -1 }),
      analytics.createIndex({ productId: 1, timestamp: -1 }),
      analytics.createIndex({ userId: 1, timestamp: -1 }),

      // Audit Logs (365-day TTL retention)
      auditLogs.createIndex({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 }),
      auditLogs.createIndex({ actorId: 1, createdAt: -1 }),
      auditLogs.createIndex({ entityType: 1, createdAt: -1 }),

      // Admin invitations
      adminInvitations.createIndex({ tokenHash: 1 }, { unique: true }),
      adminInvitations.createIndex({ email: 1, createdAt: -1 }),

      // Email jobs
      emailJobs.createIndex({ status: 1, nextRetryAt: 1 }),
      emailJobs.createIndex({ createdAt: -1 }),

      // Rate limit TTL
      rateLimits.createIndex({ resetAt: 1 }, { expireAfterSeconds: 0 }),
    ].map(ignoreExistingIndexConflict)
  );
}

export async function ensureDatabaseIndexes(): Promise<void> {
  if (!isMongoConfigured()) return;
  if (!globalThis.__sohfanIndexesPromise) {
    globalThis.__sohfanIndexesPromise = createAllIndexes().catch((err) => {
      globalThis.__sohfanIndexesPromise = undefined;
      throw err;
    });
  }
  return globalThis.__sohfanIndexesPromise;
}
