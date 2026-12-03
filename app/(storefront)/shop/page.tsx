import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopCatalogShell } from "@/components/shop/ShopFilters";
import { SOHFAN_MEDIA, PRODUCT_CATEGORIES } from "@/lib/constants/media";
import { getFilteredPublishedProducts } from "@/lib/db/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Collection — Home, Bedding, Decor & Bath Essentials",
  description:
    "Browse the complete SOHFAN US collection of linen cushions, organic cotton bedding, textured throws, ceramic decor, stoneware tableware, and bath & spa essentials.",
  alternates: {
    canonical: "/shop",
  },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    priceRange?: string;
    sale?: string;
    color?: string;
    size?: string;
    sort?: "newest" | "price_asc" | "price_desc" | "featured";
  }>;
}) {
  const sp = await searchParams;
  const { products, categoryCounts, availableColors, availableSizes } =
    await getFilteredPublishedProducts({
      q: sp.q,
      category: sp.category,
      priceRange: sp.priceRange,
      onSale: sp.sale === "1",
      color: sp.color,
      size: sp.size,
      sort: sp.sort || "featured",
    });

  const activeHeading =
    sp.category && sp.category !== "all" ? sp.category : "All Products";

  return (
    <div>
      {/* 1. Shop Hero Banner — responsive dark scrim on mobile, warm ivory overlay on desktop */}
      <section className="relative overflow-hidden border-b border-[#D8CCBD] bg-[#EAE1D3]">
        <div className="relative mx-auto min-h-[195px] max-w-[1600px] sm:min-h-[260px] lg:min-h-[320px]">
          <Image
            src={SOHFAN_MEDIA.shopHero}
            alt="SOHFAN curated bedroom and living collection"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1D1B18]/75 via-[#1D1B18]/45 to-[#1D1B18]/15 sm:from-[#F4EEE5]/95 sm:via-[#F4EEE5]/75 sm:to-transparent" />

          <div className="relative z-10 mx-auto flex min-h-[195px] max-w-7xl items-center justify-between px-4 py-7 sm:min-h-[260px] sm:px-6 sm:py-10 lg:min-h-[320px] lg:px-8">
            <div className="max-w-lg">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EAE1D3] sm:text-[11px] sm:text-[#82786D]">
                SHOP OUR COLLECTION
              </p>
              <h1 className="mt-1.5 font-serif text-3xl font-medium leading-[1.1] text-[#FBF9F5] sm:mt-2 sm:text-4xl sm:text-[#171917] lg:text-5xl">
                Timeless Pieces
                <br />
                for a Beautiful Home
              </h1>
              <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[#F4EEE5]/90 sm:mt-3 sm:text-sm sm:text-[#514B43]">
                Explore our curated collection of home essentials designed to
                bring comfort, style and harmony to your everyday life.
              </p>
            </div>

            {/* Subtle Desktop Editorial Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden select-none flex-col items-center pr-6 opacity-75 lg:flex"
            >
              <span className="font-serif text-xl tracking-[0.28em] text-[#FBF9F5]/90 drop-shadow-sm">
                SOHFAN
              </span>
              <span className="mt-1 text-[8px] uppercase tracking-[0.34em] text-[#FBF9F5]/75">
                Home · Lifestyle · More
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Category Quick Strip — circular thumbnails on mobile, 6-col editorial cards on desktop */}
      <section className="border-b border-[#D8CCBD]/80 bg-[#FBF9F5]">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
          {/* Mobile Circular Category Strip */}
          <div className="relative md:hidden">
            <div className="flex gap-4 overflow-x-auto pb-1 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {PRODUCT_CATEGORIES.map((category) => {
                const active = sp.category === category;
                return (
                  <Link
                    key={category}
                    href={
                      active
                        ? "/shop"
                        : `/shop?category=${encodeURIComponent(category)}`
                    }
                    className="group flex shrink-0 flex-col items-center gap-1.5"
                  >
                    <div
                      className={`relative h-16 w-16 overflow-hidden rounded-full border transition-all ${
                        active
                          ? "border-[#795A3B] ring-2 ring-[#795A3B] ring-offset-2 ring-offset-[#FBF9F5]"
                          : "border-[#D8CCBD] bg-[#EAE1D3] group-hover:border-[#795A3B]"
                      }`}
                    >
                      <Image
                        src={SOHFAN_MEDIA.categoryImages[category]}
                        alt={category}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <span
                      className={`text-[11px] font-medium ${
                        active ? "text-[#795A3B]" : "text-[#292925]"
                      }`}
                    >
                      {category}
                    </span>
                  </Link>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 flex h-16 items-center bg-gradient-to-l from-[#FBF9F5] via-[#FBF9F5]/80 to-transparent pl-3"
            >
              <ChevronRight className="h-4 w-4 text-[#82786D]" />
            </div>
          </div>

          {/* Desktop / Tablet 6-Column Category Cards */}
          <div className="hidden gap-4 md:grid md:grid-cols-6">
            {PRODUCT_CATEGORIES.map((category) => {
              const active = sp.category === category;
              return (
                <Link
                  key={category}
                  href={
                    active
                      ? "/shop"
                      : `/shop?category=${encodeURIComponent(category)}`
                  }
                  className={`group flex flex-col border transition-colors ${
                    active
                      ? "border-[#795A3B] bg-[#F4EEE5]"
                      : "border-[#D8CCBD]/70 bg-[#FBF9F5] hover:border-[#A67C52]"
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE1D3]">
                    <Image
                      src={SOHFAN_MEDIA.categoryImages[category]}
                      alt={category}
                      fill
                      sizes="(max-width: 1280px) 18vw, 200px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 text-[11px] font-medium text-[#1D211F]">
                    <span>{category}</span>
                    <ArrowRight className="h-3 w-3 text-[#82786D] transition-transform group-hover:translate-x-0.5 group-hover:text-[#795A3B]" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Main Catalog Layout (Sidebar Filters + Unified Header + Product Grid) */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <Suspense fallback={null}>
          <ShopCatalogShell
            categoryCounts={categoryCounts}
            availableColors={availableColors}
            availableSizes={availableSizes}
            heading={activeHeading}
            productCount={products.length}
            searchQuery={sp.q}
          >
            {products.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} compact />
                ))}
              </div>
            ) : (
              <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-10 text-center sm:p-12">
                <p className="eyebrow-label">NO MATCHES</p>
                <h3 className="mt-2 font-serif text-2xl font-medium text-[#171917]">
                  No Products Found
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#514B43]">
                  Try clearing your active filters or check back shortly as new
                  pieces are published to SOHFAN.
                </p>
                <Link
                  href="/shop"
                  className="mt-6 inline-block bg-[#4B3D30] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#20211F]"
                >
                  View All Products
                </Link>
              </div>
            )}
          </ShopCatalogShell>
        </Suspense>
      </section>

      {/* 4. New Arrivals Editorial Banner (Full-bleed image + warm ivory gradient) */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8 lg:pb-16">
        <div className="relative overflow-hidden border border-[#D8CCBD] bg-[#EAE1D3]">
          <Image
            src={SOHFAN_MEDIA.contactHero}
            alt="New arrivals styled on timber table"
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-right sm:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#EAE1D3] via-[#EAE1D3]/90 to-transparent sm:via-[#EAE1D3]/80" />

          <div className="relative z-10 max-w-md px-5 py-6 sm:px-10 sm:py-10 lg:py-12">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#795A3B] sm:text-[11px]">
              NEW ARRIVALS
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium leading-tight text-[#171917] sm:mt-2 sm:text-3xl lg:text-4xl">
              Elevate Your Space
            </h2>
            <p className="mt-2 hidden max-w-sm text-sm leading-relaxed text-[#514B43] sm:block">
              Discover the latest additions to our collection, crafted for
              modern living and timeless style.
            </p>
            <Link
              href="/shop?sort=newest"
              className="mt-3.5 inline-flex items-center gap-2 bg-[#20211F] px-4 py-2 text-[10px] font-medium tracking-[0.08em] text-white transition-colors hover:bg-[#4B3D30] sm:mt-5 sm:px-6 sm:py-2.5 sm:text-xs"
            >
              <span>Shop New Arrivals</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
