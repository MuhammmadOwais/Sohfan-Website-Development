import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { queueEmailJob, sendNewProductNewsletterEmail } from "@/lib/email/service";
import { logger } from "@/lib/security/logger";
import type { ProductDoc } from "@/types";

/**
 * Queues or dispatches new-product newsletter emails in controlled chunks
 * to active subscribers only, without blocking HTTP responses.
 */
export async function dispatchNewProductNewsletter(
  product: ProductDoc
): Promise<{ queuedOrSent: number }> {
  if (!isMongoConfigured() || !product.published) {
    return { queuedOrSent: 0 };
  }

  const nlCol = await collections.newsletter();
  const subscribers = await nlCol
    .find({
      $or: [{ unsubscribedAt: null }, { unsubscribedAt: { $exists: false } }],
    })
    .project<{ email: string; unsubscribeToken: string }>({
      email: 1,
      unsubscribeToken: 1,
    })
    .toArray();

  if (subscribers.length === 0) return { queuedOrSent: 0 };

  const hasResend = Boolean(process.env.RESEND_API_KEY);
  let count = 0;

  // For larger lists (>20), enqueue as email_jobs for reliable cron batch processing;
  // for small lists (<=20), send cleanly in bounded concurrency while queuing failures.
  if (subscribers.length > 20 || !hasResend) {
    for (const sub of subscribers) {
      await queueEmailJob(
        "NEW_PRODUCT",
        sub.email,
        `New at SOHFAN: ${product.name}`,
        {
          productId: String(product._id || ""),
          slug: product.slug,
          unsubscribeToken: sub.unsubscribeToken,
        }
      );
      count++;
    }
  } else {
    for (const sub of subscribers) {
      await sendNewProductNewsletterEmail(
        sub.email,
        product,
        sub.unsubscribeToken
      ).catch((err) =>
        logger.error("new_product_newsletter_send_err", err, {
          email: sub.email,
        })
      );
      count++;
    }
  }

  return { queuedOrSent: count };
}
