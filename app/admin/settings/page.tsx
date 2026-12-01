import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { getSiteSettings } from "@/lib/db/settings";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireRolePage(isSuperAdmin, "/admin/products/new");
  const settings = await getSiteSettings();

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="eyebrow-label">SYSTEM SETTINGS</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          Delivery &amp; Site Settings
        </h1>
      </div>

      <AdminSettingsClient
        initialSettings={{
          ...settings,
          updatedAt: settings.updatedAt,
        }}
      />
    </div>
  );
}
