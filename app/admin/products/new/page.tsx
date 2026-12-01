import { requireRolePage } from "@/lib/auth/session";
import { canCreateProduct, isSuperAdmin } from "@/lib/auth/rbac";
import { getSiteSettings } from "@/lib/db/settings";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const user = await requireRolePage(canCreateProduct, "/account");
  const settings = await getSiteSettings();

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="eyebrow-label">CATALOG STUDIO</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          Add New Product
        </h1>
      </div>

      <ProductForm
        mode="create"
        currency={settings.currency}
        isSuperAdmin={isSuperAdmin(user.role)}
      />
    </div>
  );
}
