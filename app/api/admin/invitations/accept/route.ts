import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getAuth } from "@/lib/auth/auth";
import { acceptInviteSchema } from "@/lib/validation/schemas";
import { writeAuditLog } from "@/lib/security/audit";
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
  const rl = await consumeRateLimit(`accept-invite:${ip}`, 10, 900);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = acceptInviteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid invitation data." },
      { status: 400 }
    );
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(parsed.data.token)
    .digest("hex");

  const invCol = await collections.adminInvitations();
  const invite = await invCol.findOne({ tokenHash });

  if (
    !invite ||
    invite.acceptedAt ||
    invite.revokedAt ||
    invite.expiresAt <= new Date()
  ) {
    return NextResponse.json(
      { error: "This invitation is invalid or has expired." },
      { status: 400 }
    );
  }

  const usersCol = await collections.users();
  const existing = await usersCol.findOne({ email: invite.email });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const auth = getAuth();
  const created = await auth.api.signUpEmail({
    body: {
      email: invite.email,
      password: parsed.data.password,
      name: `${invite.firstName} ${invite.lastName}`.trim(),
      firstName: invite.firstName,
      lastName: invite.lastName,
      newsletterSubscribed: false,
    },
  });

  if (!created?.user) {
    return NextResponse.json(
      { error: "Unable to create admin account." },
      { status: 500 }
    );
  }

  await usersCol.updateOne(
    { email: invite.email },
    {
      $set: {
        role: invite.role,
        status: "ACTIVE",
        emailVerified: true,
        updatedAt: new Date(),
      },
    }
  );

  await invCol.updateOne(
    { _id: invite._id },
    { $set: { acceptedAt: new Date() } }
  );

  await writeAuditLog({
    actorId: created.user.id,
    actorRole: invite.role,
    action: "ADMIN_INVITATION_ACCEPTED",
    entityType: "user",
    entityId: created.user.id,
    metadata: { email: invite.email, role: invite.role },
  });

  return NextResponse.json({
    ok: true,
    role: invite.role,
  });
}
