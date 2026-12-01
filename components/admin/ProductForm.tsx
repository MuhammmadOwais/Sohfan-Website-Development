"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useState, useMemo } from "react";
import { Upload, X, ArrowRight } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/lib/constants/media";
import { calculateSalePrice } from "@/lib/orders/calculations";
import { formatCurrency, slugify } from "@/lib/utils";
import type { ProductCategory, ProductImage } from "@/types";
import type { SerializedProduct } from "@/lib/db/products";

export function ProductForm({
  mode,
  initialProduct,
  currency = "PKR",
  isSuperAdmin = false,
}: {
  mode: "create" | "edit";
  initialProduct?: SerializedProduct;
  currency?: string;
  isSuperAdmin?: boolean;
}) {
  const router = useRouter();
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const folderKey = initialProduct?.id || `prod-${generatedId}`;

  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category || "Cushions"
  );
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription || ""
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [price, setPrice] = useState<number>(initialProduct?.price ?? 2500);
  const [discountPercent, setDiscountPercent] = useState<number>(
    initialProduct?.discountPercent ?? 0
  );
  const [stock, setStock] = useState<number>(initialProduct?.stock ?? 15);
  const [colorsText, setColorsText] = useState(
    initialProduct?.colors.join(", ") || ""
  );
  const [sizesText, setSizesText] = useState(
    initialProduct?.sizes.join(", ") || ""
  );
  const [published, setPublished] = useState<boolean>(
    initialProduct?.published ?? true
  );
  const [featured, setFeatured] = useState<boolean>(
    initialProduct?.featured ?? false
  );
  const [images, setImages] = useState<ProductImage[]>(
    initialProduct?.images || []
  );

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const computedSalePrice = useMemo(() => {
    try {
      return calculateSalePrice(Number(price) || 0, Number(discountPercent) || 0);
    } catch {
      return 0;
    }
  }, [price, discountPercent]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);

    try {
      for (const file of Array.from(files)) {
        const signRes = await fetch("/api/admin/cloudinary/sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productFolderId: folderKey,
            fileName: file.name,
            contentType: file.type,
            fileSize: file.size,
          }),
        });
        const signData = await signRes.json();
        if (!signRes.ok) {
          throw new Error(signData.error || "Failed to authorize upload.");
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", signData.apiKey);
        formData.append("timestamp", String(signData.timestamp));
        formData.append("signature", signData.signature);
        formData.append("folder", signData.folder);

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
          { method: "POST", body: formData }
        );
        const uploaded = await uploadRes.json();
        if (!uploadRes.ok || !uploaded.secure_url) {
          throw new Error(
            uploaded.error?.message || "Cloudinary upload failed."
          );
        }

        setImages((prev) => [
          ...prev,
          {
            cloudinaryPublicId: uploaded.public_id,
            secureUrl: uploaded.secure_url,
            width: uploaded.width,
            height: uploaded.height,
            alt: name || file.name.replace(/\.[^.]+$/, ""),
          },
        ]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (images.length === 0) {
      setError("Please upload at least one product image to Cloudinary.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name,
        slug: slug.trim() || slugify(name),
        category,
        shortDescription,
        description,
        price: Number(price),
        discountPercent: Number(discountPercent),
        stock: Number(stock),
        colors: colorsText
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
        sizes: sizesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        images: images.map((img) => ({
          ...img,
          alt: img.alt || name || "SOHFAN product",
        })),
        published,
        featured,
      };

      const url =
        mode === "create"
          ? "/api/admin/products"
          : `/api/admin/products/${initialProduct?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save product.");
        return;
      }

      setSuccessMsg(
        mode === "create"
          ? `Product created (${data.slug}).`
          : "Product updated successfully."
      );
      if (mode === "create" && isSuperAdmin) {
        router.push("/admin/products");
      } else if (mode === "create") {
        setName("");
        setSlug("");
        setShortDescription("");
        setDescription("");
        setImages([]);
      }
      router.refresh();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Images */}
      <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
        <p className="eyebrow-label">PRODUCT MEDIA (CLOUDINARY)</p>
        <h2 className="mt-1 font-serif text-2xl font-medium text-[#171917]">
          Product Images
        </h2>
        <p className="mt-1 text-xs text-[#514B43]">
          Images upload directly via server-signed requests into{" "}
          <code>sohfan/products/{folderKey}</code>. JPG, PNG, WebP, or AVIF up
          to 5 MB.
        </p>

        <div className="mt-5 flex flex-wrap gap-4">
          {images.map((img, idx) => (
            <div
              key={img.cloudinaryPublicId || idx}
              className="relative h-32 w-28 border border-[#D8CCBD] bg-[#EAE1D3]"
            >
              <Image
                src={img.secureUrl}
                alt={img.alt || name || "Product preview"}
                fill
                sizes="120px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                aria-label="Remove image"
                className="absolute right-1 top-1 bg-[#20211F]/80 p-1 text-white hover:bg-red-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          <label className="flex h-32 w-36 cursor-pointer flex-col items-center justify-center border border-dashed border-[#A67C52] bg-[#F4EEE5] p-3 text-center text-xs text-[#514B43] hover:bg-[#EAE1D3]">
            <Upload className="mb-2 h-5 w-5 text-[#A67C52]" />
            <span>{uploading ? "Uploading..." : "Upload Images"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              disabled={uploading}
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* Product Details */}
      <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
        <h2 className="font-serif text-2xl font-medium text-[#171917]">
          Product Details
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prod-name"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Product Name *
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (mode === "create") setSlug(slugify(e.target.value));
              }}
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-slug"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              URL Slug
            </label>
            <input
              id="prod-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="auto-generated-from-name"
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-category"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Category *
            </label>
            <select
              id="prod-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prod-stock"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Stock Quantity *
            </label>
            <input
              id="prod-stock"
              type="number"
              min={0}
              required
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-price"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Original Price ({currency}) *
            </label>
            <input
              id="prod-price"
              type="number"
              min={1}
              required
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-discount"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Discount Percentage (0–95%)
            </label>
            <input
              id="prod-discount"
              type="number"
              min={0}
              max={95}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value))}
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            />
            <p className="mt-1.5 text-xs text-[#795A3B]">
              Computed Sale Price (verified on server):{" "}
              <strong>{formatCurrency(computedSalePrice, currency)}</strong>
            </p>
          </div>

          <div>
            <label
              htmlFor="prod-colors"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Colors (comma separated)
            </label>
            <input
              id="prod-colors"
              type="text"
              placeholder="Warm Ivory, Sand, Charcoal"
              value={colorsText}
              onChange={(e) => setColorsText(e.target.value)}
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-sizes"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Dimensions / Sizes (comma separated)
            </label>
            <input
              id="prod-sizes"
              type="text"
              placeholder="45×45 cm, 50×50 cm"
              value={sizesText}
              onChange={(e) => setSizesText(e.target.value)}
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="prod-short"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Short Description *
            </label>
            <input
              id="prod-short"
              type="text"
              required
              minLength={10}
              maxLength={280}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="prod-desc"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Full Description *
            </label>
            <textarea
              id="prod-desc"
              rows={5}
              required
              minLength={20}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <label className="flex items-center gap-2.5 text-xs font-medium text-[#1D211F] cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 accent-[#A67C52]"
              />
              <span>Publish immediately (triggers Latest Products, Newsletter &amp; Push)</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs font-medium text-[#1D211F] cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#A67C52]"
              />
              <span>Mark as Featured</span>
            </label>
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
      {successMsg && (
        <p className="text-xs font-medium text-[#2C5E3B]">{successMsg}</p>
      )}

      <button
        type="submit"
        disabled={submitting || uploading}
        className="inline-flex items-center gap-2 bg-[#20211F] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#A67C52] disabled:opacity-60 cursor-pointer"
      >
        <span>
          {submitting
            ? "Saving..."
            : mode === "create"
            ? "Create Product"
            : "Save Changes"}
        </span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
