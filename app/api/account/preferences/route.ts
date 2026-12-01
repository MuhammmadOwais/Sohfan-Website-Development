import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { requireSameOrigin } from "@/lib/security/csrf";

const prefSchema = z.object({
  newsletterSubscribed: z.boolean(),
});

export async function PATCH(req: NextRequest) {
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

  const json = await req.json().catch(() => null);
  const parsed = prefSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preference." }, { status: 400 });
  }

  const now = new Date();
  const [usersCol, nlCol] = await Promise.all([
    collections.users(),
    collections.newsletter(),
  ]);

  await usersCol.updateOne(
    { email: session.user.email },
    {
      $set: {
        newsletterSubscribed: parsed.data.newsletterSubscribed,
        newsletterSubscribedAt: parsed.data.newsletterSubscribed ? now : null,
        updatedAt: now,
      },
    }
  );

  if (parsed.data.newsletterSubscribed) {
    await nlCol.updateOne(
      { email: session.user.email },
      {
        $set: {
          userId: session.user.id,
          subscribedAt: now,
          unsubscribedAt: null,
          updatedAt: now,
        },
        $setOnInsert: {
          email: session.user.email,
          source: "account",
          unsubscribeToken: crypto.randomBytes(24).toString("hex"),
          createdAt: now,
        },
      },
      { upsert: true }
    );
  } else {
    await nlCol.updateOne(
      { email: session.user.email },
      { $set: { unsubscribedAt: now, updatedAt: now } }
    );
  }

  return NextResponse.json({
    ok: true,
    newsletterSubscribed: parsed.data.newsletterSubscribed,
  });
}
