import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Truck,
  ShieldCheck,
  Star,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import {
  getPublishedProductBySlug,
  getRelatedPublishedProducts,
} from "@/lib/db/products";
import { getSiteSettings } from "@/lib/db/settings";
import { getServerSession } from "@/lib/auth/session";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { formatCurrency } from "@/lib/utils";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductDetailActions } from "@/components/product/ProductDetailActions";
import { ProductDetailsAccordion } from "@/components/product/ProductDetailsAccordion";
import { ProductCard } from "@/components/product/ProductCard";
import {
  ProductReviewsSection,
  type SerializedReview,
} from "@/components/product/ProductReviewsSection";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.name,
    description: product.shortDescription,
    alternates: {
      canonical: `/shop/${product.slug}`,
    },
    openGraph: {
      title: `SOHFAN | ${product.name}`,
      description: product.shortDescription,
      images: product.images[0]?.secureUrl
        ? [{ url: product.images[0].secureUrl, alt: product.name }]
        : undefined,
    },
  };
}

async function getPublishedReviews(
  productId: string
): Promise<SerializedReview[]> {
  if (!isMongoConfigured()) return [];
  try {
    const col = await collections.reviews();
    const docs = await col
      .find({ productId, status: "PUBLISHED" })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();
    return docs.map((r) => ({
      id: String(r._id || ""),
      userId: r.userId,
      userName: r.userName,
      rating: r.rating,
      comment: r.comment,
      createdAt:
        r.createdAt instanceof Date
          ? r.createdAt.toISOString()
          : new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const [session, settings, reviews, relatedProducts] = await Promise.all([
    getServerSession(),
    getSiteSettings(),
    getPublishedReviews(product.id),
    getRelatedPublishedProducts(product.id, product.category, 4),
  ]);

  const hasDiscount = product.discountPercent > 0;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${appUrl}/shop/${product.slug}#product`,
        name: product.name,
        image: product.images.map((i) => i.secureUrl),
        description: product.description || product.shortDescription,
        sku: product.slug,
        category: product.category,
        ...(product.colors.length > 0 ? { color: product.colors.join(", ") } : {}),
        ...(product.sizes.length > 0 ? { size: product.sizes.join(", ") } : {}),
        brand: { "@type": "Brand", name: "SOHFAN" },
        offers: {
          "@type": "Offer",
          url: `${appUrl}/shop/${product.slug}`,
          priceCurrency: product.currency,
          price: product.salePrice,
          itemCondition: "https://schema.org/NewCondition",
          availability:
            product.stock > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          seller: { "@type": "Organization", name: "SOHFAN" },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: "US",
            },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: {
                "@type": "QuantitativeValue",
                minValue: 1,
                maxValue: 2,
                unitCode: "DAY",
              },
              transitTime: {
                "@type": "QuantitativeValue",
                minValue: settings.estimatedDeliveryDaysMin,
                maxValue: settings.estimatedDeliveryDaysMax,
                unitCode: "DAY",
              },
            },
          },
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "US",
            returnPolicyCategory:
              "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: 14,
            returnMethod: "https://schema.org/ReturnByMail",
          },
        },
        ...(product.ratingCount > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: product.ratingAverage.toFixed(1),
                reviewCount: product.ratingCount,
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${appUrl}/` },
          { "@type": "ListItem", position: 2, name: "Shop", item: `${appUrl}/shop` },
          {
            "@type": "ListItem",
            position: 3,
            name: product.category,
            item: `${appUrl}/shop?category=${encodeURIComponent(product.category)}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: product.name,
            item: `${appUrl}/shop/${product.slug}`,
          },
        ],
      },
    ],
  };

  const detailItems = [
    {
      id: "craft",
      title: "Design & Craft Details",
      content: product.description,
    },
    {
      id: "delivery",
      title: "Shipping & Cash on Delivery",
      content: `Orders are carefully packed in our studio and delivered within ${settings.estimatedDeliveryDaysMin}–${settings.estimatedDeliveryDaysMax} business days.\n\nComplimentary shipping is available on orders over ${formatCurrency(
        settings.freeShippingThreshold,
        settings.currency
      )}. Every order settles conveniently via Cash on Delivery and includes a unique 12-digit tracking number.`,
    },
    {
      id: "care",
      title: "Care & Material Guarantee",
      content:
        "Crafted in small batches using tactile natural textiles and architectural stoneware finishes. Spot clean or hand wash woven textiles gently in cool water; wipe ceramic surfaces with a soft damp cloth away from harsh abrasives.",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1 text-[11px] uppercase tracking-[0.14em] text-[#82786D] sm:mb-7 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <Link href="/" className="shrink-0 transition-colors hover:text-[#795A3B]">
          Home
        </Link>
        <ChevronRight className="h-3 w-3 shrink-0 text-[#C5B9AA]" />
        <Link
          href="/shop"
          className="shrink-0 transition-colors hover:text-[#795A3B]"
        >
          Shop
        </Link>
        <ChevronRight className="h-3 w-3 shrink-0 text-[#C5B9AA]" />
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="shrink-0 transition-colors hover:text-[#795A3B]"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3 w-3 shrink-0 text-[#C5B9AA]" />
        <span className="truncate font-medium text-[#1D211F]">
          {product.name}
        </span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-7 sm:gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Sticky Gallery on Desktop, Compact Square on Mobile */}
        <div className="lg:col-span-6 lg:sticky lg:top-28 lg:self-start">
          <ProductGallery
            images={product.images}
            productName={product.name}
            discountPercent={product.discountPercent}
            stock={product.stock}
          />
        </div>

        {/* Product Info & Purchase Column */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="eyebrow-label">{product.category}</p>
            {product.ratingCount > 0 && (
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 text-xs text-[#514B43] transition-colors hover:text-[#795A3B]"
              >
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-3 w-3 ${
                        s <= Math.round(product.ratingAverage)
                          ? "fill-[#A67C52] text-[#A67C52]"
                          : "text-[#D8CCBD]"
                      }`}
                    />
                  ))}
                </div>
                <span>
                  {product.ratingAverage.toFixed(1)} ({product.ratingCount})
                </span>
              </a>
            )}
          </div>

          <h1 className="mt-1.5 font-serif text-2xl font-medium leading-[1.15] text-[#171917] sm:mt-2 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            {product.name}
          </h1>

          {/* Price & Availability Bar */}
          <div className="mt-4 flex flex-wrap items-center gap-3 border-y border-[#D8CCBD] py-3.5 sm:mt-5 sm:py-4">
            {hasDiscount ? (
              <>
                <span className="text-xl font-medium text-[#171917] sm:text-2xl">
                  {formatCurrency(product.salePrice, product.currency)}
                </span>
                <span className="text-sm text-[#82786D] line-through sm:text-base">
                  {formatCurrency(product.price, product.currency)}
                </span>
                <span className="bg-[#20211F] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                  -{product.discountPercent}%
                </span>
              </>
            ) : (
              <span className="text-xl font-medium text-[#171917] sm:text-2xl">
                {formatCurrency(product.price, product.currency)}
              </span>
            )}

            <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#795A3B]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  product.stock > 0 ? "bg-[#6A7B56]" : "bg-[#82786D]"
                }`}
              />
              {product.stock > 0
                ? `In Stock (${product.stock})`
                : "Currently Sold Out"}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#514B43]">
            {product.shortDescription}
          </p>

          {/* Interactive Palette, Sizes, Quantity, Add to Cart & Share */}
          <div className="mt-5 sm:mt-6">
            <ProductDetailActions
              productId={product.id}
              productName={product.name}
              stock={product.stock}
              colors={product.colors}
              sizes={product.sizes}
            />
          </div>

          {/* Compact 2-Column Studio Assurance Cards */}
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-6 sm:grid-cols-2 sm:gap-3">
            <div className="flex items-start gap-2.5 border border-[#D8CCBD]/80 bg-[#FBF9F5] p-3.5 text-xs text-[#514B43]">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#A67C52]" />
              <div>
                <p className="font-medium text-[#171917]">Studio Delivery</p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#82786D]">
                  {settings.estimatedDeliveryDaysMin}–
                  {settings.estimatedDeliveryDaysMax} business days &middot; Free
                  over{" "}
                  {formatCurrency(
                    settings.freeShippingThreshold,
                    settings.currency
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 border border-[#D8CCBD]/80 bg-[#FBF9F5] p-3.5 text-xs text-[#514B43]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A67C52]" />
              <div>
                <p className="font-medium text-[#171917]">Cash on Delivery</p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#82786D]">
                  Tracked 12-digit dispatch from checkout to doorstep.
                </p>
              </div>
            </div>
          </div>

          {/* Expandable Craft, Delivery & Care Accordions */}
          <div className="mt-6 sm:mt-7">
            <ProductDetailsAccordion items={detailItems} />
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {relatedProducts.length > 0 && (
        <section className="mt-12 border-t border-[#D8CCBD] pt-9 sm:mt-16 sm:pt-12">
          <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
            <div>
              <p className="eyebrow-label">CURATED PAIRINGS</p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-[#171917] sm:text-3xl">
                Complete Your Space
              </h2>
            </div>
            <Link
              href={`/shop?category=${encodeURIComponent(product.category)}`}
              className="inline-flex shrink-0 items-center gap-1.5 border-b border-[#A67C52] pb-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#1D211F] transition-colors hover:text-[#795A3B]"
            >
              <span>View More</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} compact />
            ))}
          </div>
        </section>
      )}

      {/* Reviews & Ratings */}
      <div id="reviews">
        <ProductReviewsSection
          productId={product.id}
          initialReviews={reviews}
          currentUserId={session?.user.id ?? null}
          ratingAverage={product.ratingAverage}
          ratingCount={product.ratingCount}
        />
      </div>
    </div>
  );
}
