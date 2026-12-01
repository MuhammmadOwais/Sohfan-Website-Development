import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging, type Messaging } from "firebase-admin/messaging";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { logger } from "@/lib/security/logger";
import type { ProductDoc } from "@/types";

function getFirebaseMessaging(): Messaging | null {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  const app = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });

  return getMessaging(app);
}

export async function sendNewProductPushNotification(
  product: ProductDoc
): Promise<{ sent: number; deactivated: number }> {
  if (!isMongoConfigured()) return { sent: 0, deactivated: 0 };

  const messaging = getFirebaseMessaging();
  if (!messaging) {
    logger.info("fcm_server_not_configured_skipping_push", {
      slug: product.slug,
    });
    return { sent: 0, deactivated: 0 };
  }

  const pushCol = await collections.pushTokens();
  const activeTokens = await pushCol
    .find({ active: true })
    .project<{ token: string }>({ token: 1 })
    .toArray();

  if (activeTokens.length === 0) {
    return { sent: 0, deactivated: 0 };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const tokens = activeTokens.map((t) => t.token);
  let sent = 0;
  const invalidTokens: string[] = [];

  for (let i = 0; i < tokens.length; i += 500) {
    const batch = tokens.slice(i, i + 500);
    const response = await messaging.sendEachForMulticast({
      tokens: batch,
      notification: {
        title: "New at SOHFAN",
        body: `Discover ${product.name} — our latest addition.`,
      },
      data: {
        url: `${appUrl}/shop/${product.slug}`,
        slug: product.slug,
      },
    });

    sent += response.successCount;
    response.responses.forEach((res, idx) => {
      if (!res.success && res.error) {
        const code = res.error.code;
        if (
          code === "messaging/registration-token-not-registered" ||
          code === "messaging/invalid-registration-token"
        ) {
          invalidTokens.push(batch[idx]);
        }
      }
    });
  }

  if (invalidTokens.length > 0) {
    await pushCol.updateMany(
      { token: { $in: invalidTokens } },
      { $set: { active: false, lastSeenAt: new Date() } }
    );
  }

  return { sent, deactivated: invalidTokens.length };
}
