import { NextRequest, NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { pushTokenSchema } from "@/lib/validation/schemas";
import { consumeRateLimit } from "@/lib/security/rate-limit";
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

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const rl = await consumeRateLimit(`push:${session.user.id}`, 20, 3600);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = pushTokenSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid push token." }, { status: 400 });
  }

  const now = new Date();
  const col = await collections.pushTokens();
  await col.updateOne(
    { token: parsed.data.token },
    {
      $set: {
        userId: session.user.id,
        platform: parsed.data.platform,
        browser: parsed.data.browser,
        active: true,
        lastSeenAt: now,
      },
      $setOnInsert: {
        token: parsed.data.token,
        createdAt: now,
      },
    },
    { upsert: true }
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;
  if (!isMongoConfigured()) {
    return NextResponse.json({ ok: true });
  }

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const col = await collections.pushTokens();
  await col.updateMany(
    { userId: session.user.id },
    { $set: { active: false, lastSeenAt: new Date() } }
  );

  return NextResponse.json({ ok: true });
}
