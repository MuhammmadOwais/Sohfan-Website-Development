import { NextRequest, NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const json = await req.json().catch(() => null);
  const token = typeof json?.token === "string" ? json.token.trim() : "";

  if (!token) {
    return NextResponse.json(
      { error: "Unsubscribe token is missing." },
      { status: 400 }
    );
  }

  const col = await collections.newsletter();
  const subscriber = await col.findOne({ unsubscribeToken: token });
  if (!subscriber) {
    return NextResponse.json(
      { error: "Invalid unsubscribe token." },
      { status: 404 }
    );
  }

  const now = new Date();
  await col.updateOne(
    { _id: subscriber._id },
    { $set: { unsubscribedAt: now, updatedAt: now } }
  );

  const usersCol = await collections.users();
  await usersCol.updateOne(
    { email: subscriber.email },
    { $set: { newsletterSubscribed: false, updatedAt: now } }
  );

  return NextResponse.json({ ok: true });
}
