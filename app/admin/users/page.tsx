import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import {
  AdminUsersClient,
  type SafeUserRow,
} from "@/components/admin/AdminUsersClient";
import type { AccountStatus, UserRole } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await requireRolePage(isSuperAdmin, "/admin/products/new");

  const docs = isMongoConfigured()
    ? await (await collections.users())
        .find({})
        .project({
          name: 1,
          firstName: 1,
          lastName: 1,
          email: 1,
          role: 1,
          status: 1,
          emailVerified: 1,
          createdAt: 1,
          lastLoginAt: 1,
        })
        .sort({ createdAt: -1 })
        .limit(200)
        .toArray()
    : [];

  const safeRows: SafeUserRow[] = docs.map((u) => ({
    id: String(u._id),
    name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.name || "",
    email: u.email,
    role: (u.role as UserRole) || "CUSTOMER",
    status: (u.status as AccountStatus) || "ACTIVE",
    emailVerified: Boolean(u.emailVerified),
    createdAt:
      u.createdAt instanceof Date
        ? u.createdAt.toISOString()
        : new Date().toISOString(),
    lastLoginAt:
      u.lastLoginAt instanceof Date ? u.lastLoginAt.toISOString() : null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">USER DIRECTORY</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          Users &amp; Customers ({safeRows.length})
        </h1>
        <p className="mt-1 text-xs text-[#82786D]">
          Passwords and authentication secrets are hashed and never accessible.
        </p>
      </div>

      <AdminUsersClient
        initialUsers={safeRows}
        currentAdminEmail={admin.email}
      />
    </div>
  );
}
