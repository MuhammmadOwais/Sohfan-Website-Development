"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SOHFAN_MEDIA } from "@/lib/constants/media";

const SLIDES = [
  {
    eyebrow: "SOHFAN",
    title: "More Than Just Home Essentials",
    subtitle:
      "Curated pieces for a more beautiful, comfortable and meaningful life.",
    ctaLabel: "Explore Collection",
    ctaHref: "/shop",
    image: SOHFAN_MEDIA.homeHero,
    imageAlt: "Warm neutral living room styled with SOHFAN cushions and ceramic vase",
  },
  {
    eyebrow: "AUTUMN / WINTER CURATION",
    title: "Timeless Calm for Everyday Living",
    subtitle:
      "Natural linens, tactile woven throws, and artisanal stoneware crafted to anchor quiet spaces.",
    ctaLabel: "Shop New Arrivals",
    ctaHref: "/shop?sort=newest",
    image: SOHFAN_MEDIA.homeFeatured,
    imageAlt: "SOHFAN textured cushions and soft throws on neutral sofa",
  },
  {
    eyebrow: "CRAFTED TEXTILES",
    title: "Thoughtful Details. Lasting Comfort.",
    subtitle:
      "Designed in earthy ivory, charcoal, and warm bronze tones that age gracefully.",
    ctaLabel: "Our Story",
    ctaHref: "/about",
    image: SOHFAN_MEDIA.homeEditorial4,
    imageAlt: "Minimalist lifestyle objects curated by SOHFAN",
  },
];

export function HomeHeroSlider() {
  const [index, setIndex] = useState(0);
  const active = SLIDES[index];

  function prev() {
    setIndex((i) => (i === 0 ? SLIDES.length - 1 : i - 1));
  }
  function next() {
    setIndex((i) => (i === SLIDES.length - 1 ? 0 : i + 1));
  }

  return (
    <section className="relative overflow-hidden border-b border-[#D8CCBD] bg-[#EAE1D3]">
      <div className="relative mx-auto min-h-[500px] max-w-[1600px] lg:min-h-[580px]">
        {/* Background Editorial Photography */}
        <Image
          src={active.image}
          alt={active.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center transition-opacity duration-500"
        />
        {/* Soft Left-to-Right Gradient Overlay for crisp HTML readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#F4EEE5]/95 via-[#F4EEE5]/75 to-transparent lg:via-[#F4EEE5]/55" />

        {/* Content */}
        <div className="relative z-10 mx-auto flex min-h-[500px] max-w-7xl flex-col justify-between px-4 py-14 sm:px-6 lg:min-h-[580px] lg:px-8 lg:py-20">
          <div className="my-auto max-w-xl">
            <p className="eyebrow-label mb-3">{active.eyebrow}</p>
            <h1 className="font-serif text-[38px] font-medium leading-[1.08] text-[#171917] sm:text-[56px] lg:text-[66px]">
              {active.title}
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#514B43] sm:text-[17px]">
              {active.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={active.ctaHref}
                className="inline-flex items-center gap-3 bg-[#20211F] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#A67C52]"
              >
                <span>{active.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Slide Index & Arrows */}
          <div className="mt-8 flex items-center gap-5 text-xs font-medium tracking-[0.18em] text-[#514B43]">
            <span>
              0{index + 1} <span className="text-[#82786D]">/ 0{SLIDES.length}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous hero slide"
                className="flex h-8 w-8 items-center justify-center border border-[#D8CCBD] bg-[#FBF9F5]/80 text-[#1D211F] transition-colors hover:border-[#A67C52] hover:text-[#A67C52] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next hero slide"
                className="flex h-8 w-8 items-center justify-center border border-[#D8CCBD] bg-[#FBF9F5]/80 text-[#1D211F] transition-colors hover:border-[#A67C52] hover:text-[#A67C52] cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
