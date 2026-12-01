import Link from "next/link";
import Image from "next/image";
import { PlusCircle, Edit2 } from "lucide-react";
import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProductsListPage() {
  await requireRolePage(isSuperAdmin, "/admin/products/new");

  const products = isMongoConfigured()
    ? await (await collections.products())
        .find({})
        .sort({ createdAt: -1 })
        .limit(200)
        .toArray()
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">CATALOG MANAGEMENT</p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
            Products ({products.length})
          </h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-[#20211F] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#A67C52]"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add Product</span>
        </Link>
      </div>

      <div className="overflow-x-auto border border-[#D8CCBD] bg-[#FBF9F5]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#D8CCBD] bg-[#F4EEE5] uppercase tracking-[0.12em] text-[#82786D]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8CCBD]/60">
            {products.map((p) => (
              <tr key={String(p._id)}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-10 shrink-0 border border-[#D8CCBD] bg-[#EAE1D3]">
                      {p.images[0]?.secureUrl && (
                        <Image
                          src={p.images[0].secureUrl}
                          alt={p.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-[#171917]">{p.name}</p>
                      <p className="text-[11px] text-[#82786D]">/shop/{p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-[#514B43]">{p.category}</td>
                <td className="px-4 py-3 text-[#171917]">
                  {formatCurrency(p.salePrice, p.currency)}
                  {p.discountPercent > 0 && (
                    <span className="ml-1.5 text-[10px] text-[#A67C52]">
                      (-{p.discountPercent}%)
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-[#514B43]">{p.stock}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${
                      p.published
                        ? "bg-[#2C5E3B]/10 text-[#2C5E3B]"
                        : "bg-[#82786D]/15 text-[#514B43]"
                    }`}
                  >
                    {p.published ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/products/${String(p._id)}/edit`}
                    className="inline-flex items-center gap-1 border border-[#D8CCBD] px-3 py-1.5 text-[11px] font-medium text-[#1D211F] hover:border-[#A67C52] hover:text-[#A67C52]"
                  >
                    <Edit2 className="h-3 w-3" />
                    <span>Edit</span>
                  </Link>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-[#514B43]"
                >
                  No products created yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
