import { NextRequest, NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { analyticsEventSchema } from "@/lib/validation/schemas";
import { consumeRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";

export async function POST(req: NextRequest) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;

  if (!isMongoConfigured()) {
    return NextResponse.json({ ok: true });
  }

  const ip = await getClientIp();
  const rl = await consumeRateLimit(`analytics:${ip}`, 120, 60);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = analyticsEventSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event." }, { status: 400 });
  }

  const session = await getServerSession();
  const col = await collections.analytics();
  await col.insertOne({
    userId: session?.user.id ?? null,
    sessionId: session?.user.id ? "auth" : `anon:${ip.slice(0, 16)}`,
    eventType: parsed.data.eventType,
    path: parsed.data.path,
    productId: parsed.data.productId ?? null,
    metadata: parsed.data.metadata,
    timestamp: new Date(),
  });

  return NextResponse.json({ ok: true });
}
