"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react";
import { SOHFAN_MEDIA } from "@/lib/constants/media";
import { cn } from "@/lib/utils";

const STORIES = [
  {
    quote:
      "SOHFAN has completely transformed the calm of my living room. The fabric weight, understated finish, and attention to detail feel genuinely elevated.",
    author: "Hannah R.",
    location: "Chesterfield, MO",
    piece: "Linen Cushion Cover",
    image: SOHFAN_MEDIA.homeTestimonial,
    imageAlt: "Warm sunlit living room styled with SOHFAN ceramic vase and candle",
  },
  {
    quote:
      "Every piece arrived neatly packaged and looks even warmer in natural morning light. The stoneware bowls have become part of our daily family table.",
    author: "Omar K.",
    location: "St. Louis, MO",
    piece: "Stoneware Dinner Set",
    image: SOHFAN_MEDIA.categoryImages.Tableware,
    imageAlt: "Handcrafted SOHFAN stoneware bowls on warm timber table",
  },
  {
    quote:
      "The textured knit throw drapes effortlessly across our sofa without feeling heavy. It brings that quiet, timeless hotel warmth right into our home.",
    author: "Claire M.",
    location: "Chicago, IL",
    piece: "Textured Throw Blanket",
    image: SOHFAN_MEDIA.homeEditorial4,
    imageAlt: "SOHFAN cozy neutral textures and stoneware accents",
  },
];

export function CustomerStoriesSection() {
  const [index, setIndex] = useState(0);
  const active = STORIES[index];

  function prev() {
    setIndex((i) => (i === 0 ? STORIES.length - 1 : i - 1));
  }

  function next() {
    setIndex((i) => (i === STORIES.length - 1 ? 0 : i + 1));
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      {/* Header Row */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow-label">WHAT OUR CUSTOMERS SAY</p>
          <h2 className="mt-1.5 font-serif text-[32px] font-medium leading-[1.12] text-[#1D211F] lg:text-[44px]">
            Real Homes. Real Stories.
          </h2>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <div className="flex items-center gap-2 text-xs text-[#514B43]">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className="h-3.5 w-3.5 fill-[#A67C52] text-[#A67C52]"
                />
              ))}
            </div>
            <span className="font-medium text-[#171917]">4.9 / 5</span>
            <span className="text-[#82786D]">Verified Homes</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous customer story"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8CCBD] bg-[#FBF9F5] text-[#292925] transition-colors hover:border-[#A67C52] hover:text-[#A67C52] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next customer story"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8CCBD] bg-[#FBF9F5] text-[#292925] transition-colors hover:border-[#A67C52] hover:text-[#A67C52] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Testimonial Split Card */}
      <div className="grid grid-cols-1 overflow-hidden border border-[#D8CCBD] bg-[#FBF9F5] lg:grid-cols-12">
        {/* Image Side (Top on mobile, Right on desktop) */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE1D3] lg:order-2 lg:col-span-5 lg:aspect-auto lg:min-h-[340px]">
          <Image
            src={active.image}
            alt={active.imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover transition-opacity duration-500"
          />
        </div>

        {/* Quote Content Side */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:order-1 lg:col-span-7 lg:p-12">
          <div>
            <div className="flex items-center justify-between gap-3">
              <Quote className="h-7 w-7 stroke-[1.25] text-[#A67C52]/70" />
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className="h-3.5 w-3.5 fill-[#A67C52] text-[#A67C52]"
                  />
                ))}
              </div>
            </div>

            <blockquote className="mt-5 font-serif text-xl leading-[1.42] text-[#171917] sm:text-2xl lg:text-[28px]">
              &ldquo;{active.quote}&rdquo;
            </blockquote>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8CCBD]/80 pt-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#171917]">
                {active.author}{" "}
                <span className="font-normal text-[#82786D]">
                  &mdash; {active.location}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-[#A67C52]">
                Piece: {active.piece}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {STORIES.map((story, idx) => (
                <button
                  key={story.author}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`View story from ${story.author}`}
                  className={cn(
                    "h-2 rounded-full transition-all cursor-pointer",
                    idx === index
                      ? "w-6 bg-[#20211F]"
                      : "w-2 bg-[#D8CCBD] hover:bg-[#A67C52]"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
