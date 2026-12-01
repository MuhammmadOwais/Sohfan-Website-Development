"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types";

export function ProductGallery({
  images,
  productName,
  discountPercent = 0,
  stock = 1,
}: {
  images: ProductImage[];
  productName: string;
  discountPercent?: number;
  stock?: number;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = images[selectedIndex] || images[0];
  const hasMultiple = images.length > 1;
  const outOfStock = stock <= 0;

  function goPrev() {
    setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }

  function goNext() {
    setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }

  return (
    <div className="space-y-3">
      <div className="group relative aspect-square w-full overflow-hidden border border-[#D8CCBD]/80 bg-[#EFE7DB] sm:aspect-[4/5]">
        {current?.secureUrl ? (
          <Image
            src={current.secureUrl}
            alt={current.alt || productName}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-500"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-[0.2em] text-[#82786D]">
            SOHFAN
          </div>
        )}

        {/* Status Badges */}
        {(discountPercent > 0 || outOfStock) && (
          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
            {discountPercent > 0 && (
              <span className="bg-[#20211F] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                Save {discountPercent}%
              </span>
            )}
            {outOfStock && (
              <span className="border border-[#D8CCBD] bg-[#FBF9F5]/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#514B43]">
                Sold Out
              </span>
            )}
          </div>
        )}

        {/* Carousel Arrows */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#D8CCBD]/80 bg-[#FBF9F5]/90 text-[#1D211F] shadow-sm backdrop-blur-sm transition-all hover:border-[#795A3B] hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#D8CCBD]/80 bg-[#FBF9F5]/90 text-[#1D211F] shadow-sm backdrop-blur-sm transition-all hover:border-[#795A3B] hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="pointer-events-none absolute bottom-3 right-3 bg-[#20211F]/75 px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-white backdrop-blur-sm">
              {selectedIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {/* Responsive Thumbnail Strip */}
      {hasMultiple && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {images.map((img, idx) => (
            <button
              key={img.cloudinaryPublicId || idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1} of ${productName}`}
              className={cn(
                "relative aspect-square w-16 shrink-0 overflow-hidden border bg-[#EFE7DB] transition-all sm:w-auto cursor-pointer",
                idx === selectedIndex
                  ? "border-[#795A3B] ring-1 ring-[#795A3B]"
                  : "border-[#D8CCBD] opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={img.secureUrl}
                alt={img.alt || `${productName} view ${idx + 1}`}
                fill
                sizes="100px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
