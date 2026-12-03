import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { newsletterSchema } from "@/lib/validation/schemas";
import { consumeRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";

export async function POST(req: NextRequest) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const ip = await getClientIp();
  const rl = await consumeRateLimit(`newsletter:${ip}`, 10, 3600);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many subscription attempts. Please wait before trying again." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  if (typeof json?.website === "string" && json.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }
  const parsed = newsletterSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid email address." },
      { status: 400 }
    );
  }

  const session = await getServerSession();
  const col = await collections.newsletter();
  const existing = await col.findOne({ email: parsed.data.email });

  if (existing && !existing.unsubscribedAt) {
    return NextResponse.json({ ok: true, alreadySubscribed: true });
  }

  const now = new Date();
  await col.updateOne(
    { email: parsed.data.email },
    {
      $set: {
        userId: session?.user.id ?? existing?.userId ?? null,
        subscribedAt: now,
        unsubscribedAt: null,
        updatedAt: now,
      },
      $setOnInsert: {
        email: parsed.data.email,
        source: parsed.data.source,
        unsubscribeToken: crypto.randomBytes(24).toString("hex"),
        createdAt: now,
      },
    },
    { upsert: true }
  );

  if (session?.user.id) {
    const usersCol = await collections.users();
    await usersCol.updateOne(
      { email: session.user.email },
      { $set: { newsletterSubscribed: true, newsletterSubscribedAt: now } }
    );
  }

  return NextResponse.json({ ok: true, alreadySubscribed: false }, { status: 201 });
}
