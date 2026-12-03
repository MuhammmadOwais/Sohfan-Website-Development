import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Leaf, Home, Heart, Sparkles, ArrowRight, Award, Clock, Layers } from "lucide-react";
import { SOHFAN_MEDIA } from "@/lib/constants/media";

export const metadata: Metadata = {
  title: "About SOHFAN — Our Story, Craft & Philosophy",
  description:
    "Learn about SOHFAN, our Chesterfield, Missouri lifestyle studio, and our small-batch commitment to tactile textiles, ceramics, and quiet everyday living in the USA.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <div>
      {/* 1. Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#D8CCBD] bg-[#EAE1D3]">
        <div className="relative mx-auto min-h-[280px] max-w-[1600px] sm:min-h-[360px] lg:min-h-[460px]">
          <Image
            src={SOHFAN_MEDIA.aboutHero}
            alt="SOHFAN natural linen cushions and warm interior"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4EEE5]/95 via-[#F4EEE5]/80 to-transparent" />
          <div className="relative z-10 mx-auto flex min-h-[280px] max-w-7xl flex-col justify-center px-4 py-9 sm:min-h-[360px] sm:px-6 sm:py-12 lg:min-h-[460px] lg:px-8 lg:py-14">
            <div className="max-w-xl">
              <p className="eyebrow-label">ABOUT US</p>
              <h1 className="mt-1.5 font-serif text-3xl font-medium leading-[1.1] text-[#171917] sm:mt-2 sm:text-5xl lg:text-6xl">
                More Than Just
                <br />
                Home Essentials
              </h1>
              <p className="mt-3 text-xs leading-relaxed text-[#514B43] sm:mt-4 sm:text-base">
                At SOHFAN, we believe that a beautiful home is not just a
                place—it is a feeling. We create curated home essentials that
                bring comfort, style, and harmony to your everyday life.
              </p>
              <div className="mt-5 sm:mt-7">
                <a
                  href="#our-story"
                  className="inline-flex items-center gap-2 bg-[#20211F] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#A67C52] sm:px-6 sm:py-3"
                >
                  <span>Our Story</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How SOHFAN Began + Stats */}
      <section
        id="our-story"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20"
      >
        <div className="grid grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Mobile Section Header (shown above image on mobile/tablet, integrated on desktop) */}
          <div className="lg:hidden">
            <p className="eyebrow-label">OUR STORY</p>
            <h2 className="mt-1.5 font-serif text-3xl font-medium leading-tight text-[#171917] sm:text-4xl">
              How SOHFAN Began
            </h2>
          </div>

          <div className="relative aspect-[16/10] overflow-hidden border border-[#D8CCBD] bg-[#EAE1D3] sm:aspect-[4/3] lg:col-span-5">
            <Image
              src={SOHFAN_MEDIA.aboutStory}
              alt="SOHFAN woven throw with signature hangtag"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-4">
            <div className="hidden lg:block">
              <p className="eyebrow-label">OUR STORY</p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-[#171917]">
                How SOHFAN Began
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#514B43] lg:mt-4">
              SOHFAN was born from a simple idea—to make everyday living calmer
              and more intentional. What started as a passion for timeless
              design and natural textures has grown into a home and lifestyle
              studio serving households that value quiet comfort, authenticity,
              and enduring craft.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#514B43] sm:mt-4">
              We believe that the smallest rituals—a soft linen cushion, a warm
              woven throw, a stoneware vessel on a sunlit table—shape how you
              feel inside your space every day.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 border border-[#D8CCBD] bg-[#FBF9F5] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1D211F] transition-colors hover:border-[#795A3B] hover:text-[#795A3B] sm:mt-6 sm:w-auto sm:py-2.5"
            >
              <span>Explore Our Pieces</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-px overflow-hidden border border-[#D8CCBD] bg-[#D8CCBD] sm:grid-cols-4 lg:col-span-3 lg:grid-cols-1 lg:gap-4 lg:overflow-visible lg:border-y-0 lg:border-r-0 lg:border-l lg:bg-transparent lg:pl-8">
            <div className="flex items-start gap-3 bg-[#FBF9F5] p-3.5 sm:items-center sm:p-4 lg:bg-transparent lg:p-0">
              <Home className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-[#A67C52] sm:mt-0 sm:h-5 sm:w-5" />
              <div>
                <p className="font-serif text-xl font-medium leading-none text-[#171917] sm:text-2xl">
                  10K+
                </p>
                <p className="mt-1 text-[11px] leading-tight text-[#82786D] sm:text-xs">
                  Happy Homes
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-[#FBF9F5] p-3.5 sm:items-center sm:p-4 lg:bg-transparent lg:p-0">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-[#A67C52] sm:mt-0 sm:h-5 sm:w-5" />
              <div>
                <p className="font-serif text-xl font-medium leading-none text-[#171917] sm:text-2xl">
                  5+
                </p>
                <p className="mt-1 text-[11px] leading-tight text-[#82786D] sm:text-xs">
                  Years of Craft
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-[#FBF9F5] p-3.5 sm:items-center sm:p-4 lg:bg-transparent lg:p-0">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-[#A67C52] sm:mt-0 sm:h-5 sm:w-5" />
              <div>
                <p className="font-serif text-xl font-medium leading-none text-[#171917] sm:text-2xl">
                  3K+
                </p>
                <p className="mt-1 text-[11px] leading-tight text-[#82786D] sm:text-xs">
                  Curated Pieces
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-[#FBF9F5] p-3.5 sm:items-center sm:p-4 lg:bg-transparent lg:p-0">
              <Award className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-[#A67C52] sm:mt-0 sm:h-5 sm:w-5" />
              <div>
                <p className="font-serif text-xl font-medium leading-none text-[#171917] sm:text-2xl">
                  100%
                </p>
                <p className="mt-1 text-[11px] leading-tight text-[#82786D] sm:text-xs">
                  Quality Commitment
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Values */}
      <section className="border-y border-[#D8CCBD] bg-[#FBF9F5] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="eyebrow-label">OUR VALUES</p>
              <h2 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
                What Drives Us
              </h2>
              <p className="mt-2 text-sm text-[#514B43]">
                Our principles guide every textile we weave, every ceramic glaze
                we choose, and every home we enter.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:col-span-8">
              <div>
                <Leaf className="h-5 w-5 stroke-[1.5] text-[#A67C52]" />
                <h3 className="mt-3 font-serif text-xl font-medium text-[#171917]">
                  Quality
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#514B43]">
                  Natural fibres and enduring finishes crafted to last season
                  after season.
                </p>
              </div>
              <div>
                <Home className="h-5 w-5 stroke-[1.5] text-[#A67C52]" />
                <h3 className="mt-3 font-serif text-xl font-medium text-[#171917]">
                  Comfort
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#514B43]">
                  Tactile pieces designed to make every corner feel deeply
                  inviting.
                </p>
              </div>
              <div>
                <Heart className="h-5 w-5 stroke-[1.5] text-[#A67C52]" />
                <h3 className="mt-3 font-serif text-xl font-medium text-[#171917]">
                  Sustainability
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#514B43]">
                  Thoughtful small-batch sourcing with mindful packaging
                  standards.
                </p>
              </div>
              <div>
                <Sparkles className="h-5 w-5 stroke-[1.5] text-[#A67C52]" />
                <h3 className="mt-3 font-serif text-xl font-medium text-[#171917]">
                  Elegance
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#514B43]">
                  Warm minimalist proportions rooted in calm, neutral tones.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Mission Dark Luxury Section */}
      <section className="relative overflow-hidden bg-[#20211F] text-white">
        <Image
          src={SOHFAN_MEDIA.aboutMission}
          alt="SOHFAN evening ambiance with stoneware and candles"
          fill
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <p className="eyebrow-label">OUR MISSION</p>
            <h2 className="mt-2 font-serif text-3xl font-medium leading-[1.15] text-white sm:text-5xl">
              A More Beautiful
              <br />
              Everyday
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#E5DDD0]">
              Our mission is to design and deliver home essentials that inspire
              calm, elevate your sanctuary, and make everyday moments more
              meaningful.
            </p>
            <div className="mt-7">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-[#A67C52] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#795A3B]"
              >
                <span>Shop Our Collection</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-center border-t border-white/20 pt-8 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
            <blockquote className="font-serif text-2xl italic leading-relaxed text-[#F4EEE5] sm:text-3xl">
              &ldquo;We don&apos;t just curate products—we shape quiet
              experiences for a home that feels unmistakably yours.&rdquo;
            </blockquote>
            <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-[#D7C1A5]">
              &mdash; Team SOHFAN
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
