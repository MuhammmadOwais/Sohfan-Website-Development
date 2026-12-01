"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { SOHFAN_MEDIA } from "@/lib/constants/media";
import { ProductCard } from "@/components/product/ProductCard";
import type { SerializedProduct } from "@/lib/db/products";
import { cn } from "@/lib/utils";

const COLLECTION_HIGHLIGHTS = [
  {
    name: "Cushions",
    tagline: "Natural Linen Collection",
    image: SOHFAN_MEDIA.categoryImages.Cushions,
    href: "/shop?category=Cushions",
  },
  {
    name: "Throws",
    tagline: "Textured Weave Edit",
    image: SOHFAN_MEDIA.categoryImages.Throws,
    href: "/shop?category=Throws",
  },
  {
    name: "Decor",
    tagline: "Sculptural Ceramics",
    image: SOHFAN_MEDIA.categoryImages.Decor,
    href: "/shop?category=Decor",
  },
  {
    name: "Bedding",
    tagline: "Soft Cotton Layers",
    image: SOHFAN_MEDIA.categoryImages.Bedding,
    href: "/shop?category=Bedding",
  },
  {
    name: "Tableware",
    tagline: "Handcrafted Stoneware",
    image: SOHFAN_MEDIA.categoryImages.Tableware,
    href: "/shop?category=Tableware",
  },
  {
    name: "Bath & Spa",
    tagline: "Quiet Ritual Textiles",
    image: SOHFAN_MEDIA.categoryImages["Bath & Spa"],
    href: "/shop?category=Bath%20%26%20Spa",
  },
];

export function FeaturedCollectionSection({
  products,
}: {
  products: SerializedProduct[];
}) {
  const hasProducts = products.length > 0;
  const totalItems = hasProducts ? products.length : COLLECTION_HIGHLIGHTS.length;

  const [desktopOffset, setDesktopOffset] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  const visibleDesktopCount = 4;
  const maxDesktopOffset = Math.max(0, totalItems - visibleDesktopCount);

  function prevDesktop() {
    setDesktopOffset((prev) =>
      prev <= 0 ? maxDesktopOffset : Math.max(0, prev - 1)
    );
  }

  function nextDesktop() {
    setDesktopOffset((prev) => (prev >= maxDesktopOffset ? 0 : prev + 1));
  }

  function scrollMobile(direction: -1 | 1) {
    const track = mobileTrackRef.current;
    if (!track) return;
    const cardWidth = track.firstElementChild
      ? (track.firstElementChild as HTMLElement).offsetWidth + 14
      : 260;
    const nextIdx = Math.min(
      Math.max(0, mobileIndex + direction),
      totalItems - 1
    );
    setMobileIndex(nextIdx);
    track.scrollTo({ left: nextIdx * cardWidth, behavior: "smooth" });
  }

  function handleMobileScroll() {
    const track = mobileTrackRef.current;
    if (!track || !track.firstElementChild) return;
    const cardWidth = (track.firstElementChild as HTMLElement).offsetWidth + 14;
    if (cardWidth <= 0) return;
    const idx = Math.round(track.scrollLeft / cardWidth);
    setMobileIndex(Math.min(Math.max(0, idx), totalItems - 1));
  }

  const desktopProducts = hasProducts
    ? products.slice(desktopOffset, desktopOffset + visibleDesktopCount)
    : [];
  const desktopHighlights = !hasProducts
    ? COLLECTION_HIGHLIGHTS.slice(
        desktopOffset,
        desktopOffset + visibleDesktopCount
      )
    : [];

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden border border-[#D8CCBD] bg-[#F4EEE5]">
        {/* Upper Background Image + Text Overlay */}
        <div className="relative min-h-[340px] sm:min-h-[380px] lg:min-h-[420px]">
          <Image
            src={SOHFAN_MEDIA.homeFeatured}
            alt="Timeless elegance SOHFAN featured collection"
            fill
            sizes="100vw"
            className="object-cover object-center lg:object-right"
          />

          {/* Responsive Readability Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#F4EEE5]/95 via-[#F4EEE5]/82 to-[#F4EEE5]/35 lg:bg-gradient-to-r lg:from-[#F4EEE5]/95 lg:via-[#F4EEE5]/78 lg:to-transparent" />

          {/* Editorial Copy Over Image */}
          <div className="relative z-10 max-w-xl px-6 pt-10 pb-24 sm:px-10 sm:pt-12 sm:pb-28 lg:px-14 lg:pt-14 lg:pb-32">
            <div className="flex items-center gap-4">
              <span className="eyebrow-label text-[#514B43]">
                FEATURED COLLECTION
              </span>
              <span
                className="h-px flex-1 max-w-[110px] bg-[#82786D]/45"
                aria-hidden="true"
              />
            </div>

            <h2 className="mt-3 font-serif text-[34px] font-medium leading-[1.08] text-[#171917] sm:text-[44px] lg:text-[52px]">
              Timeless Elegance
              <br />
              for Everyday Living
            </h2>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#514B43] sm:text-[15px]">
              Thoughtfully designed. Beautifully made. Our curated collection
              brings together comfort, style and simplicity.
            </p>

            <div className="mt-6">
              <Link
                href="/shop?sort=featured"
                className="inline-flex items-center gap-2.5 bg-[#20211F] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#A67C52]"
              >
                <span>View Collection</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Lower Overlapping Product Slider */}
        <div className="relative z-20 -mt-14 px-4 pb-8 sm:-mt-20 sm:px-8 lg:-mt-24 lg:px-12">
          {/* Desktop 4-Column Slider */}
          <div className="relative hidden lg:block">
            {totalItems > visibleDesktopCount && (
              <>
                <button
                  type="button"
                  onClick={prevDesktop}
                  aria-label="Previous featured products"
                  className="absolute -left-5 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D8CCBD] bg-[#FBF9F5] text-[#292925] shadow-sm transition-colors hover:border-[#A67C52] hover:text-[#A67C52] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextDesktop}
                  aria-label="Next featured products"
                  className="absolute -right-5 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D8CCBD] bg-[#FBF9F5] text-[#292925] shadow-sm transition-colors hover:border-[#A67C52] hover:text-[#A67C52] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}

            <div className="grid grid-cols-4 gap-5">
              {hasProducts
                ? desktopProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      showAddToCart={false}
                    />
                  ))
                : desktopHighlights.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="group block border border-[#D8CCBD]/80 bg-[#FBF9F5] shadow-[0_6px_20px_rgba(29,33,31,0.05)] transition-colors hover:border-[#A67C52]"
                    >
                      <div className="relative aspect-[4/4] overflow-hidden bg-[#EAE1D3]">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-sans text-[15px] font-medium text-[#292925] transition-colors group-hover:text-[#A67C52]">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#514B43]">
                          {item.tagline}
                        </p>
                      </div>
                    </Link>
                  ))}
            </div>
          </div>

          {/* Mobile & Tablet Horizontal Swipe Slider */}
          <div className="lg:hidden">
            <div
              ref={mobileTrackRef}
              onScroll={handleMobileScroll}
              className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {hasProducts
                ? products.map((product) => (
                    <div
                      key={product.id}
                      className="w-[74%] shrink-0 snap-start sm:w-[46%]"
                    >
                      <ProductCard product={product} showAddToCart={false} />
                    </div>
                  ))
                : COLLECTION_HIGHLIGHTS.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="group block w-[74%] shrink-0 snap-start border border-[#D8CCBD]/80 bg-[#FBF9F5] shadow-[0_6px_20px_rgba(29,33,31,0.05)] sm:w-[46%]"
                    >
                      <div className="relative aspect-square overflow-hidden bg-[#EAE1D3]">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="(max-width: 640px) 75vw, 45vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-3.5">
                        <h3 className="font-sans text-[15px] font-medium text-[#292925]">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#514B43]">
                          {item.tagline}
                        </p>
                      </div>
                    </Link>
                  ))}
            </div>

            {/* Mobile Carousel Controls & Dots */}
            <div className="mt-4 flex items-center justify-between px-1">
              <button
                type="button"
                onClick={() => scrollMobile(-1)}
                disabled={mobileIndex <= 0}
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CCBD] bg-[#FBF9F5] text-[#292925] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: Math.min(totalItems, 6) }).map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      mobileIndex === i
                        ? "w-4 bg-[#20211F]"
                        : "w-1.5 bg-[#D8CCBD]"
                    )}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollMobile(1)}
                disabled={mobileIndex >= totalItems - 1}
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CCBD] bg-[#FBF9F5] text-[#292925] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Bottom Centered Explore Link */}
          <div className="mt-7 flex items-center justify-center gap-4">
            <span
              className="hidden h-px w-16 bg-[#D8CCBD] sm:block"
              aria-hidden="true"
            />
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#514B43] transition-colors hover:text-[#A67C52]"
            >
              <span>Explore More Collections</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#A67C52]" />
            </Link>
            <span
              className="hidden h-px w-16 bg-[#D8CCBD] sm:block"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
