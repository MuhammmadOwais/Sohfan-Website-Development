import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { canManageAdmins } from "@/lib/auth/rbac";
import { adminInviteSchema } from "@/lib/validation/schemas";
import { sendAdminInvitationEmail } from "@/lib/email/service";
import { writeAuditLog } from "@/lib/security/audit";
import { requireSameOrigin } from "@/lib/security/csrf";
import { stripHtml } from "@/lib/utils";

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json({ admins: [], invitations: [] });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canManageAdmins(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const [usersCol, invCol] = await Promise.all([
    collections.users(),
    collections.adminInvitations(),
  ]);

  const [admins, invitations] = await Promise.all([
    usersCol
      .find({ role: { $in: ["SUPER_ADMIN", "PRODUCT_ADMIN"] } })
      .project({
        name: 1,
        firstName: 1,
        lastName: 1,
        email: 1,
        role: 1,
        status: 1,
        createdAt: 1,
      })
      .sort({ createdAt: -1 })
      .toArray(),
    invCol
      .find({ acceptedAt: null, revokedAt: null })
      .project({ tokenHash: 0 })
      .sort({ createdAt: -1 })
      .toArray(),
  ]);

  return NextResponse.json({
    admins: admins.map((a) => ({ ...a, id: String(a._id) })),
    invitations: invitations.map((i) => ({ ...i, id: String(i._id) })),
  });
}

export async function POST(req: NextRequest) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canManageAdmins(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const json = await req.json().catch(() => null);
  const parsed = adminInviteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid invitation data." },
      { status: 400 }
    );
  }

  const usersCol = await collections.users();
  const existingUser = await usersCol.findOne({ email: parsed.data.email });
  if (existingUser) {
    return NextResponse.json(
      { error: "A user with this email already exists." },
      { status: 409 }
    );
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  const invCol = await collections.adminInvitations();
  const inserted = await invCol.insertOne({
    email: parsed.data.email,
    firstName: stripHtml(parsed.data.firstName),
    lastName: stripHtml(parsed.data.lastName),
    role: parsed.data.role,
    tokenHash,
    invitedBy: session.user.id,
    expiresAt,
    acceptedAt: null,
    revokedAt: null,
    createdAt: now,
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const inviteUrl = `${appUrl}/auth/accept-invite?token=${rawToken}`;

  await sendAdminInvitationEmail(
    parsed.data.email,
    parsed.data.firstName,
    parsed.data.role,
    inviteUrl
  );

  await writeAuditLog({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "ADMIN_CREATED",
    entityType: "admin_invitation",
    entityId: String(inserted.insertedId),
    metadata: { email: parsed.data.email, role: parsed.data.role },
  });

  return NextResponse.json(
    {
      ok: true,
      id: String(inserted.insertedId),
      inviteUrl,
    },
    { status: 201 }
  );
}
