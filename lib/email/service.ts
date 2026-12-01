import { Resend } from "resend";
import * as React from "react";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { logger } from "@/lib/security/logger";
import {
  AdminInvitationEmail,
  ContactInquiryEmail,
  NewProductEmail,
  OrderConfirmationEmail,
  OrderStatusUpdateEmail,
  ResetPasswordEmail,
  VerifyEmailTemplate,
  WelcomeEmail,
} from "@/emails/templates";
import type { EmailJobDoc, OrderDoc, ProductDoc } from "@/types";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function getFromEmail(): string {
  return process.env.EMAIL_FROM || "SOHFAN <onboarding@resend.dev>";
}

async function sendImmediateOrQueue(
  type: EmailJobDoc["type"],
  to: string,
  subject: string,
  reactElement: React.ReactElement,
  payload: Record<string, unknown>
): Promise<boolean> {
  const resend = getResendClient();
  if (!resend) {
    logger.warn("resend_not_configured_email_queued", { type, to });
    await queueEmailJob(
      type,
      to,
      subject,
      payload,
      "RESEND_API_KEY not configured"
    );
    return false;
  }

  try {
    const result = await resend.emails.send({
      from: getFromEmail(),
      to,
      subject,
      react: reactElement,
    });

    if (result.error) {
      throw new Error(result.error.message);
    }

    if (isMongoConfigured()) {
      const col = await collections.emailJobs();
      await col.insertOne({
        type,
        to,
        subject,
        payload,
        status: "SENT",
        attempts: 1,
        lastError: null,
        nextRetryAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    return true;
  } catch (err) {
    logger.error("email_send_failed", err, { type, to });
    await queueEmailJob(
      type,
      to,
      subject,
      payload,
      err instanceof Error ? err.message : "Unknown Resend error"
    );
    return false;
  }
}

export async function queueEmailJob(
  type: EmailJobDoc["type"],
  to: string,
  subject: string,
  payload: Record<string, unknown>,
  lastError: string | null = null
): Promise<void> {
  if (!isMongoConfigured()) return;
  try {
    const col = await collections.emailJobs();
    await col.insertOne({
      type,
      to,
      subject,
      payload,
      status: "PENDING",
      attempts: lastError ? 1 : 0,
      lastError,
      nextRetryAt: new Date(Date.now() + 5 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  } catch (err) {
    logger.error("queue_email_job_failed", err, { type, to });
  }
}

export async function sendVerificationEmail(
  to: string,
  firstName: string,
  verifyUrl: string
) {
  return sendImmediateOrQueue(
    "VERIFY_EMAIL",
    to,
    "Verify your SOHFAN email address",
    React.createElement(VerifyEmailTemplate, { firstName, verifyUrl }),
    { firstName, verifyUrl }
  );
}

export async function sendWelcomeEmail(
  to: string,
  firstName: string,
  verifyUrl?: string
) {
  return sendImmediateOrQueue(
    "WELCOME",
    to,
    "Welcome to SOHFAN — Home / Lifestyle / More",
    React.createElement(WelcomeEmail, { firstName, verifyUrl }),
    { firstName, verifyUrl }
  );
}

export async function sendResetPasswordEmail(
  to: string,
  firstName: string,
  resetUrl: string
) {
  return sendImmediateOrQueue(
    "RESET_PASSWORD",
    to,
    "Reset your SOHFAN password",
    React.createElement(ResetPasswordEmail, { firstName, resetUrl }),
    { firstName, resetUrl }
  );
}

export async function sendOrderConfirmationEmail(
  order: OrderDoc,
  estimatedWindow: string
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const trackingUrl = `${appUrl}/account/orders/${order._id}`;
  return sendImmediateOrQueue(
    "ORDER_CONFIRMATION",
    order.customerSnapshot.email,
    `SOHFAN Order Confirmed — ${order.orderNumber}`,
    React.createElement(OrderConfirmationEmail, {
      customerName: order.customerSnapshot.firstName,
      orderNumber: order.orderNumber,
      trackingNumber: order.trackingNumber,
      items: order.items,
      subtotal: order.subtotal,
      discountTotal: order.discountTotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
      currency: order.currency,
      estimatedWindow,
      trackingUrl,
    }),
    {
      orderId: String(order._id || ""),
      orderNumber: order.orderNumber,
      trackingNumber: order.trackingNumber,
    }
  );
}

export async function sendOrderLifecycleEmail(
  order: OrderDoc,
  type: "OUT_FOR_DELIVERY" | "DELIVERED"
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const trackingUrl = `${appUrl}/account/orders/${order._id}`;
  const isOut = type === "OUT_FOR_DELIVERY";
  const statusTitle = isOut
    ? "Your Order Is Out for Delivery"
    : "Your SOHFAN Order Has Arrived";
  const message = isOut
    ? "Your SOHFAN order is currently with our courier and out for delivery today. Please keep Cash on Delivery ready upon arrival."
    : "Your SOHFAN order has been delivered. We hope these pieces bring warmth and calm to your space.";

  return sendImmediateOrQueue(
    type,
    order.customerSnapshot.email,
    `${statusTitle} — ${order.orderNumber}`,
    React.createElement(OrderStatusUpdateEmail, {
      customerName: order.customerSnapshot.firstName,
      orderNumber: order.orderNumber,
      trackingNumber: order.trackingNumber,
      statusTitle,
      message,
      trackingUrl,
    }),
    { orderId: String(order._id || ""), orderNumber: order.orderNumber }
  );
}

export async function sendAdminInvitationEmail(
  to: string,
  firstName: string,
  role: string,
  inviteUrl: string
) {
  return sendImmediateOrQueue(
    "ADMIN_INVITATION",
    to,
    "Invitation to SOHFAN Studio Admin",
    React.createElement(AdminInvitationEmail, { firstName, role, inviteUrl }),
    { firstName, role, inviteUrl }
  );
}

export async function sendNewProductNewsletterEmail(
  to: string,
  product: ProductDoc,
  unsubscribeToken: string
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const productUrl = `${appUrl}/shop/${product.slug}`;
  const unsubscribeUrl = `${appUrl}/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
  const imageUrl = product.images[0]?.secureUrl || "";

  return sendImmediateOrQueue(
    "NEW_PRODUCT",
    to,
    `New at SOHFAN: ${product.name}`,
    React.createElement(NewProductEmail, {
      productName: product.name,
      shortDescription: product.shortDescription,
      imageUrl,
      price: product.price,
      salePrice: product.salePrice,
      discountPercent: product.discountPercent,
      currency: product.currency,
      productUrl,
      unsubscribeUrl,
    }),
    {
      productId: String(product._id || ""),
      slug: product.slug,
      unsubscribeToken,
    }
  );
}

export async function sendContactInquiryEmail(input: {
  senderName: string;
  senderEmail: string;
  inquiryType: string;
  message: string;
}) {
  const to =
    process.env.CONTACT_TO_EMAIL ||
    process.env.INITIAL_ADMIN_EMAIL ||
    "support@sohfan.com";

  return sendImmediateOrQueue(
    "CONTACT_INQUIRY",
    to,
    `[SOHFAN Contact] ${input.inquiryType} — ${input.senderName}`,
    React.createElement(ContactInquiryEmail, input),
    input
  );
}

export async function processPendingEmailJobs(batchSize = 25): Promise<{
  processed: number;
  sent: number;
  failed: number;
}> {
  if (!isMongoConfigured()) return { processed: 0, sent: 0, failed: 0 };
  const resend = getResendClient();
  if (!resend) return { processed: 0, sent: 0, failed: 0 };

  const col = await collections.emailJobs();
  const productsCol = await collections.products();
  const now = new Date();
  const jobs = await col
    .find({
      status: "PENDING",
      nextRetryAt: { $lte: now },
      attempts: { $lt: 5 },
    })
    .limit(batchSize)
    .toArray();

  let sent = 0;
  let failed = 0;

  for (const job of jobs) {
    try {
      let element: React.ReactElement | null = null;

      if (job.type === "NEW_PRODUCT") {
        const slug = String(job.payload.slug || "");
        const product = await productsCol.findOne({ slug, published: true });
        if (!product) {
          await col.updateOne(
            { _id: job._id },
            {
              $set: {
                status: "FAILED",
                lastError: "Product unavailable",
                updatedAt: new Date(),
              },
            }
          );
          failed++;
          continue;
        }
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        element = React.createElement(NewProductEmail, {
          productName: product.name,
          shortDescription: product.shortDescription,
          imageUrl: product.images[0]?.secureUrl || "",
          price: product.price,
          salePrice: product.salePrice,
          discountPercent: product.discountPercent,
          currency: product.currency,
          productUrl: `${appUrl}/shop/${product.slug}`,
          unsubscribeUrl: `${appUrl}/newsletter/unsubscribe?token=${encodeURIComponent(
            String(job.payload.unsubscribeToken || "")
          )}`,
        });
      } else if (job.type === "VERIFY_EMAIL") {
        element = React.createElement(VerifyEmailTemplate, {
          firstName: String(job.payload.firstName || ""),
          verifyUrl: String(job.payload.verifyUrl || ""),
        });
      } else if (job.type === "RESET_PASSWORD") {
        element = React.createElement(ResetPasswordEmail, {
          firstName: String(job.payload.firstName || ""),
          resetUrl: String(job.payload.resetUrl || ""),
        });
      } else if (job.type === "ADMIN_INVITATION") {
        element = React.createElement(AdminInvitationEmail, {
          firstName: String(job.payload.firstName || ""),
          role: String(job.payload.role || "PRODUCT_ADMIN"),
          inviteUrl: String(job.payload.inviteUrl || ""),
        });
      }

      if (!element) {
        await col.updateOne(
          { _id: job._id },
          {
            $set: {
              status: "FAILED",
              lastError: "Unsupported retry payload",
              updatedAt: new Date(),
            },
          }
        );
        failed++;
        continue;
      }

      const res = await resend.emails.send({
        from: getFromEmail(),
        to: job.to,
        subject: job.subject,
        react: element,
      });

      if (res.error) throw new Error(res.error.message);

      await col.updateOne(
        { _id: job._id },
        {
          $set: { status: "SENT", updatedAt: new Date() },
          $inc: { attempts: 1 },
        }
      );
      sent++;
    } catch (err) {
      const attempts = (job.attempts || 0) + 1;
      await col.updateOne(
        { _id: job._id },
        {
          $set: {
            status: attempts >= 5 ? "FAILED" : "PENDING",
            attempts,
            lastError: err instanceof Error ? err.message : "Retry failed",
            nextRetryAt: new Date(Date.now() + attempts * 10 * 60 * 1000),
            updatedAt: new Date(),
          },
        }
      );
      failed++;
    }
  }

  return { processed: jobs.length, sent, failed };
}
