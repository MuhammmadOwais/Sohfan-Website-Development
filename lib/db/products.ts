import { ObjectId, Sort } from "mongodb";
import { collections } from "./collections";
import { isMongoConfigured } from "./client";
import type { ProductCategory, ProductDoc } from "@/types";

export interface SerializedProduct {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: ProductCategory;
  colors: string[];
  sizes: string[];
  images: ProductDoc["images"];
  price: number;
  discountPercent: number;
  salePrice: number;
  currency: string;
  stock: number;
  published: boolean;
  featured: boolean;
  ratingAverage: number;
  ratingCount: number;
  createdAt: string;
}

export function serializeProduct(doc: ProductDoc): SerializedProduct {
  return {
    id: String(doc._id || ""),
    slug: doc.slug,
    name: doc.name,
    shortDescription: doc.shortDescription,
    description: doc.description,
    category: doc.category,
    colors: doc.colors || [],
    sizes: doc.sizes || [],
    images: doc.images || [],
    price: doc.price,
    discountPercent: doc.discountPercent || 0,
    salePrice: doc.salePrice ?? doc.price,
    currency: doc.currency || "PKR",
    stock: doc.stock ?? 0,
    published: Boolean(doc.published),
    featured: Boolean(doc.featured),
    ratingAverage: doc.ratingAverage || 0,
    ratingCount: doc.ratingCount || 0,
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : new Date().toISOString(),
  };
}

export async function getLatestPublishedProducts(
  limit = 8
): Promise<SerializedProduct[]> {
  if (!isMongoConfigured()) return [];
  try {
    const col = await collections.products();
    const docs = await col
      .find({ published: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
    return docs.map(serializeProduct);
  } catch {
    return [];
  }
}

export async function getFeaturedPublishedProducts(
  limit = 8
): Promise<SerializedProduct[]> {
  if (!isMongoConfigured()) return [];
  try {
    const col = await collections.products();
    const featuredDocs = await col
      .find({ published: true, featured: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    if (featuredDocs.length > 0) {
      return featuredDocs.map(serializeProduct);
    }

    const latestDocs = await col
      .find({ published: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
    return latestDocs.map(serializeProduct);
  } catch {
    return [];
  }
}

export interface ShopFilterParams {
  q?: string;
  category?: string;
  priceRange?: string;
  onSale?: boolean;
  color?: string;
  size?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "featured";
}

export async function getFilteredPublishedProducts(
  params: ShopFilterParams
): Promise<{
  products: SerializedProduct[];
  categoryCounts: Record<string, number>;
  availableColors: string[];
  availableSizes: string[];
}> {
  if (!isMongoConfigured()) {
    return {
      products: [],
      categoryCounts: {},
      availableColors: [],
      availableSizes: [],
    };
  }

  try {
    const col = await collections.products();
    const filter: Record<string, unknown> = { published: true };

    if (params.q && params.q.trim()) {
      const escaped = params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { category: regex },
      ];
    }

    if (params.category && params.category !== "all") {
      filter.category = params.category;
    }

    if (params.onSale) {
      filter.discountPercent = { $gt: 0 };
    }

    if (params.color) {
      const escapedColor = params.color
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.colors = new RegExp(`^${escapedColor}$`, "i");
    }

    if (params.size) {
      const escapedSize = params.size
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.sizes = new RegExp(`^${escapedSize}$`, "i");
    }

    if (params.priceRange) {
      if (params.priceRange === "0-2000") {
        filter.salePrice = { $gte: 0, $lte: 2000 };
      } else if (params.priceRange === "2001-5000") {
        filter.salePrice = { $gte: 2001, $lte: 5000 };
      } else if (params.priceRange === "5001-10000") {
        filter.salePrice = { $gte: 5001, $lte: 10000 };
      } else if (params.priceRange === "10001+") {
        filter.salePrice = { $gte: 10001 };
      }
    }

    let sortQuery: Sort = { createdAt: -1 };
    if (params.sort === "price_asc") sortQuery = { salePrice: 1, createdAt: -1 };
    else if (params.sort === "price_desc")
      sortQuery = { salePrice: -1, createdAt: -1 };
    else if (params.sort === "featured")
      sortQuery = { featured: -1, createdAt: -1 };

    const [docs, agg, facetDocs] = await Promise.all([
      col.find(filter).sort(sortQuery).limit(60).toArray(),
      col
        .aggregate<{ _id: string; count: number }>([
          { $match: { published: true } },
          { $group: { _id: "$category", count: { $sum: 1 } } },
        ])
        .toArray(),
      col
        .find({ published: true })
        .project<{ colors?: string[]; sizes?: string[] }>({
          colors: 1,
          sizes: 1,
        })
        .toArray(),
    ]);

    const categoryCounts: Record<string, number> = {};
    for (const row of agg) {
      categoryCounts[row._id] = row.count;
    }

    const colorSet = new Set<string>();
    const sizeSet = new Set<string>();
    for (const item of facetDocs) {
      for (const c of item.colors || []) if (c.trim()) colorSet.add(c.trim());
      for (const s of item.sizes || []) if (s.trim()) sizeSet.add(s.trim());
    }

    return {
      products: docs.map(serializeProduct),
      categoryCounts,
      availableColors: Array.from(colorSet).slice(0, 12),
      availableSizes: Array.from(sizeSet).slice(0, 12),
    };
  } catch {
    return {
      products: [],
      categoryCounts: {},
      availableColors: [],
      availableSizes: [],
    };
  }
}

export async function getPublishedProductBySlug(
  slug: string
): Promise<SerializedProduct | null> {
  if (!isMongoConfigured()) return null;
  try {
    const col = await collections.products();
    const doc = await col.findOne({ slug, published: true });
    return doc ? serializeProduct(doc) : null;
  } catch {
    return null;
  }
}

export async function getRelatedPublishedProducts(
  excludeProductId: string,
  category: ProductCategory,
  limit = 4
): Promise<SerializedProduct[]> {
  if (!isMongoConfigured()) return [];
  try {
    const col = await collections.products();
    const sameCategoryDocs = await col
      .find({ published: true, category })
      .sort({ featured: -1, createdAt: -1 })
      .limit(limit + 4)
      .toArray();

    const related = sameCategoryDocs
      .map(serializeProduct)
      .filter((p) => p.id !== excludeProductId)
      .slice(0, limit);

    if (related.length >= limit) return related;

    const fallbackDocs = await col
      .find({ published: true })
      .sort({ createdAt: -1 })
      .limit(limit + 6)
      .toArray();

    const seenIds = new Set([excludeProductId, ...related.map((p) => p.id)]);
    for (const doc of fallbackDocs) {
      const serialized = serializeProduct(doc);
      if (!seenIds.has(serialized.id)) {
        related.push(serialized);
        seenIds.add(serialized.id);
        if (related.length >= limit) break;
      }
    }

    return related;
  } catch {
    return [];
  }
}

export async function getProductById(
  id: string
): Promise<SerializedProduct | null> {
  if (!isMongoConfigured()) return null;
  try {
    const col = await collections.products();
    const query = ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { _id: new ObjectId(id) as unknown as string }] }
      : { _id: id };
    const doc = await col.findOne(query);
    return doc ? serializeProduct(doc) : null;
  } catch {
    return null;
  }
}
