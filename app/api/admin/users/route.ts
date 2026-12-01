import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { getServerSession } from "@/lib/auth/session";
import { canViewUsers, canManageAdmins } from "@/lib/auth/rbac";
import { writeAuditLog } from "@/lib/security/audit";
import { requireSameOrigin } from "@/lib/security/csrf";

const patchUserSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(["ACTIVE", "DISABLED"]).optional(),
  role: z.enum(["CUSTOMER", "PRODUCT_ADMIN", "SUPER_ADMIN"]).optional(),
});

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json({ users: [] });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canViewUsers(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const usersCol = await collections.users();
  // Safe field projection ONLY — passwords/hashes/tokens are NEVER returned
  const docs = await usersCol
    .find({})
    .project({
      name: 1,
      firstName: 1,
      lastName: 1,
      email: 1,
      role: 1,
      status: 1,
      emailVerified: 1,
      newsletterSubscribed: 1,
      createdAt: 1,
      lastLoginAt: 1,
    })
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();

  return NextResponse.json({
    users: docs.map((u) => ({
      id: String(u._id),
      name: u.name || "",
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      email: u.email,
      role: u.role || "CUSTOMER",
      status: u.status || "ACTIVE",
      emailVerified: Boolean(u.emailVerified),
      newsletterSubscribed: Boolean(u.newsletterSubscribed),
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt || null,
    })),
  });
}

export async function PATCH(req: NextRequest) {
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
  const parsed = patchUserSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const usersCol = await collections.users();
  const query = ObjectId.isValid(parsed.data.userId)
    ? {
        $or: [
          { _id: parsed.data.userId },
          { _id: new ObjectId(parsed.data.userId) as unknown as string },
        ],
      }
    : { _id: parsed.data.userId };

  const target = await usersCol.findOne(query);
  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (target.email === session.user.email && parsed.data.status === "DISABLED") {
    return NextResponse.json(
      { error: "You cannot disable your own active Super Admin account." },
      { status: 400 }
    );
  }

  const update: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.status) update.status = parsed.data.status;
  if (parsed.data.role) update.role = parsed.data.role;

  await usersCol.updateOne({ _id: target._id }, { $set: update });

  await writeAuditLog({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "ADMIN_ROLE_CHANGED",
    entityType: "user",
    entityId: String(target._id),
    metadata: {
      email: target.email,
      status: parsed.data.status,
      role: parsed.data.role,
    },
  });

  return NextResponse.json({ ok: true });
}
