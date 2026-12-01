import { notFound } from "next/navigation";
import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { getProductById } from "@/lib/db/products";
import { getSiteSettings } from "@/lib/db/settings";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRolePage(isSuperAdmin, "/admin/products/new");
  const { id } = await params;

  const [product, settings] = await Promise.all([
    getProductById(id),
    getSiteSettings(),
  ]);

  if (!product) notFound();

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="eyebrow-label">EDIT PRODUCT</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          {product.name}
        </h1>
      </div>

      <ProductForm
        mode="edit"
        initialProduct={product}
        currency={settings.currency}
        isSuperAdmin={true}
      />
    </div>
  );
}
