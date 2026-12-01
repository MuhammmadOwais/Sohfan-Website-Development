import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { AdminInviteClient } from "@/components/admin/AdminInviteClient";

export const dynamic = "force-dynamic";

export default async function AdminAdminsPage() {
  await requireRolePage(isSuperAdmin, "/admin/products/new");

  let admins: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
  }> = [];
  let invitations: Array<{
    id: string;
    email: string;
    role: string;
    expiresAt: string;
  }> = [];

  if (isMongoConfigured()) {
    const [usersCol, invCol] = await Promise.all([
      collections.users(),
      collections.adminInvitations(),
    ]);
    const [admDocs, invDocs] = await Promise.all([
      usersCol
        .find({ role: { $in: ["SUPER_ADMIN", "PRODUCT_ADMIN"] } })
        .project({ name: 1, firstName: 1, lastName: 1, email: 1, role: 1, status: 1 })
        .toArray(),
      invCol
        .find({ acceptedAt: null, revokedAt: null })
        .project({ tokenHash: 0 })
        .toArray(),
    ]);

    admins = admDocs.map((a) => ({
      id: String(a._id),
      name: `${a.firstName || ""} ${a.lastName || ""}`.trim() || a.name || "",
      email: a.email,
      role: a.role,
      status: a.status || "ACTIVE",
    }));
    invitations = invDocs.map((i) => ({
      id: String(i._id),
      email: i.email,
      role: i.role,
      expiresAt: i.expiresAt.toISOString(),
    }));
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="eyebrow-label">ACCESS CONTROL</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          Admin Management
        </h1>
      </div>

      <AdminInviteClient admins={admins} invitations={invitations} />
    </div>
  );
}
