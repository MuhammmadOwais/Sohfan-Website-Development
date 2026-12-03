import { NextRequest, NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { contactSchema } from "@/lib/validation/schemas";
import { consumeRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";
import { sendContactInquiryEmail } from "@/lib/email/service";
import { stripHtml } from "@/lib/utils";
import { logger } from "@/lib/security/logger";

export async function POST(req: NextRequest) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Service unavailable: database not configured." },
      { status: 503 }
    );
  }

  const ip = await getClientIp();
  const rl = await consumeRateLimit(`contact:${ip}`, 5, 3600);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages submitted. Please wait before trying again." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  if (typeof json?.website === "string" && json.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }
  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid contact submission." },
      { status: 400 }
    );
  }

  const cleanName = stripHtml(parsed.data.name);
  const cleanMessage = stripHtml(parsed.data.message);

  try {
    const col = await collections.contactMessages();
    await col.insertOne({
      name: cleanName,
      email: parsed.data.email,
      inquiryType: parsed.data.inquiryType,
      message: cleanMessage,
      ip,
      createdAt: new Date(),
    });

    // Non-blocking Resend notification to business concierge inbox
    sendContactInquiryEmail({
      senderName: cleanName,
      senderEmail: parsed.data.email,
      inquiryType: parsed.data.inquiryType,
      message: cleanMessage,
    }).catch((err) => {
      logger.error("contact_admin_email_failed", err);
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    logger.error("contact_submit_failed", err);
    return NextResponse.json(
      { error: "Unable to save your message. Please try again." },
      { status: 500 }
    );
  }
}
