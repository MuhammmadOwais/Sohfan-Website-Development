import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Truck,
  ShieldCheck,
  Leaf,
  Headphones,
  ArrowRight,
  Gem,
  Sparkles,
  Home as HomeIcon,
} from "lucide-react";
import { HomeHeroSlider } from "@/components/home/HomeHeroSlider";
import { FeaturedCollectionSection } from "@/components/home/FeaturedCollectionSection";
import { CustomerStoriesSection } from "@/components/home/CustomerStoriesSection";
import { HomeFaqSection } from "@/components/home/HomeFaqSection";
import { SOHFAN_FAQS } from "@/lib/constants/faq";
import { ProductCard } from "@/components/product/ProductCard";
import { SOHFAN_MEDIA } from "@/lib/constants/media";
import {
  getFeaturedPublishedProducts,
  getLatestPublishedProducts,
} from "@/lib/db/products";
import { getSiteSettings } from "@/lib/db/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SOHFAN | Luxury Home, Lifestyle & Self-Care Store USA",
  description:
    "Explore SOHFAN — your US destination for natural linen cushions, organic cotton bedding, woven throws, ceramic decor, stoneware tableware, and bath & spa lifestyle essentials. Ships nationwide from Chesterfield, MO with Cash on Delivery.",
  alternates: {
    canonical: "/",
  },
};

const HOME_CATEGORIES = [
  {
    name: "Cushions",
    subtitle: "Stone-washed linens",
    image: SOHFAN_MEDIA.categoryImages.Cushions,
  },
  {
    name: "Bedding",
    subtitle: "Breathable cottons",
    image: SOHFAN_MEDIA.categoryImages.Bedding,
  },
  {
    name: "Throws",
    subtitle: "Textured weaves",
    image: SOHFAN_MEDIA.categoryImages.Throws,
  },
  {
    name: "Decor",
    subtitle: "Ceramic vessels",
    image: SOHFAN_MEDIA.categoryImages.Decor,
  },
  {
    name: "Tableware",
    subtitle: "Artisanal stoneware",
    image: SOHFAN_MEDIA.categoryImages.Tableware,
  },
  {
    name: "Bath & Spa",
    subtitle: "Quiet daily rituals",
    image: SOHFAN_MEDIA.categoryImages["Bath & Spa"],
  },
] as const;

export default async function HomePage() {
  const [latestProducts, featuredProducts, settings] = await Promise.all([
    getLatestPublishedProducts(8),
    getFeaturedPublishedProducts(8),
    getSiteSettings(),
  ]);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const structuredDataGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "OnlineStore", "HomeGoodsStore"],
        "@id": `${appUrl}/#organization`,
        name: "SOHFAN",
        legalName: "SOHFAN LLC",
        alternateName: [
          "SOHFAN Store",
          "SOHFAN E-Commerce",
          "SOHFAN Home & Lifestyle",
          "SOHFAN USA",
        ],
        url: appUrl,
        logo: {
          "@type": "ImageObject",
          url: SOHFAN_MEDIA.mainLogo,
        },
        image: [SOHFAN_MEDIA.homeHero, SOHFAN_MEDIA.aboutStory],
        description:
          "SOHFAN is a United States online home, lifestyle, and self-care store headquartered in Chesterfield, MO, offering linen cushions, organic cotton bedding, throws, ceramic home decor, stoneware tableware, and bath & spa essentials with nationwide US delivery and Cash on Delivery.",
        email: "support@sohfan.com",
        telephone: "+1-314-904-9538",
        priceRange: "$$",
        currenciesAccepted: settings.currency || "USD",
        paymentAccepted: "Cash on Delivery",
        areaServed: {
          "@type": "Country",
          name: "United States",
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: "Chesterfield",
          addressLocality: "Chesterfield",
          addressRegion: "MO",
          postalCode: "63017",
          addressCountry: "US",
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+1-314-904-9538",
          email: "support@sohfan.com",
          contactType: "customer service",
          areaServed: "US",
          availableLanguage: ["English"],
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ],
            opens: "10:00",
            closes: "19:00",
          },
        ],
        knowsAbout: [
          "Home Decor",
          "Linen Cushions",
          "Organic Cotton Bedding",
          "Woven Throws",
          "Stoneware Tableware",
          "Bath and Spa Lifestyle",
          "Self-Care Home Rituals",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${appUrl}/#website`,
        url: appUrl,
        name: "SOHFAN",
        inLanguage: "en-US",
        publisher: { "@id": `${appUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${appUrl}/shop?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${appUrl}/#faq`,
        mainEntity: SOHFAN_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredDataGraph) }}
      />

      {/* 1. Hero Slider */}
      <HomeHeroSlider />

      {/* 2. USP Trust Strip */}
      <section className="border-b border-[#D8CCBD] bg-[#FBF9F5]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-[#D8CCBD]/60 sm:grid-cols-4 sm:divide-y-0">
          <div className="flex items-center gap-3 px-4 py-4 sm:px-6 sm:py-5">
            <Truck className="h-5 w-5 shrink-0 stroke-[1.5] text-[#A67C52]" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#171917]">
                Free Shipping
              </p>
              <p className="text-xs text-[#82786D]">
                Orders over {settings.currency}{" "}
                {settings.freeShippingThreshold.toLocaleString("en-US")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-4 sm:px-6 sm:py-5">
            <ShieldCheck className="h-5 w-5 shrink-0 stroke-[1.5] text-[#A67C52]" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#171917]">
                Cash on Delivery
              </p>
              <p className="text-xs text-[#82786D]">
                Pay comfortably at your door
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-4 sm:px-6 sm:py-5">
            <Leaf className="h-5 w-5 shrink-0 stroke-[1.5] text-[#A67C52]" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#171917]">
                Premium Quality
              </p>
              <p className="text-xs text-[#82786D]">Crafted for lasting beauty</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-4 sm:px-6 sm:py-5">
            <Headphones className="h-5 w-5 shrink-0 stroke-[1.5] text-[#A67C52]" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#171917]">
                Dedicated Support
              </p>
              <p className="text-xs text-[#82786D]">Mon–Sat concierge care</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Shop by Category — Editorial Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#D8CCBD] pb-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="eyebrow-label">SHOP BY CATEGORY</p>
            <h2 className="mt-1.5 font-serif text-[32px] font-medium leading-[1.12] text-[#1D211F] lg:text-[44px]">
              Find What Feels Like Home
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#514B43]">
              From tactile textiles to sculptural stoneware, explore pieces
              curated to bring quiet warmth to every room.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center gap-2 self-start border border-[#A67C52] bg-transparent px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#292925] transition-colors hover:bg-[#A67C52] hover:text-white sm:self-end"
          >
            <span>Shop All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:gap-6">
          {HOME_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group block overflow-hidden border border-[#D8CCBD]/80 bg-[#FBF9F5] transition-colors hover:border-[#A67C52]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE1D3] lg:aspect-[16/10]">
                <Image
                  src={cat.image}
                  alt={`${cat.name} collection`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-5 sm:py-4">
                <div className="min-w-0">
                  <h3 className="truncate font-serif text-lg font-medium text-[#171917] transition-colors group-hover:text-[#A67C52] sm:text-2xl">
                    {cat.name}
                  </h3>
                  <p className="hidden truncate text-xs text-[#82786D] sm:block">
                    {cat.subtitle}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#A67C52] transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured Collection (Background Photo + Text Overlay + Overlapping Slider) */}
      <FeaturedCollectionSection products={featuredProducts} />

      {/* 5. Dynamic Latest Products (MongoDB Live Query) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#D8CCBD] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow-label">LATEST ARRIVALS</p>
            <h2 className="mt-1 font-serif text-[32px] font-medium text-[#1D211F] lg:text-[44px]">
              Our Most Loved &amp; Latest Pieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#1D211F] transition-colors hover:text-[#A67C52]"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#A67C52]" />
          </Link>
        </div>

        {latestProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {latestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-12 text-center">
            <p className="eyebrow-label">CURATED CATALOG</p>
            <h3 className="mt-2 font-serif text-2xl font-medium text-[#171917]">
              New Collection Arriving Soon
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#514B43]">
              Products published in the SOHFAN Admin Studio automatically appear
              here in real time.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 bg-[#20211F] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#A67C52]"
            >
              <span>Browse Shop</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

      {/* 6. Dark Luxury Section — Full-Bleed SOHFAN Difference */}
      <section className="w-full overflow-hidden bg-[#20211F] text-[#F4EEE5]">
        <div className="grid w-full grid-cols-1 lg:grid-cols-2">
          {/* Left 50% Full-Bleed Editorial Photo */}
          <div className="relative aspect-[16/10] w-full sm:aspect-[16/9] lg:aspect-auto lg:min-h-[500px]">
            <Image
              src={SOHFAN_MEDIA.homeDifference}
              alt="Tactile details on SOHFAN cushion and sofa"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#20211F]/90 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#20211F]/80"
              aria-hidden="true"
            />
          </div>

          {/* Right 50% Editorial Content */}
          <div className="flex flex-col justify-center px-5 py-9 sm:px-10 sm:py-12 lg:px-16 lg:py-16 xl:px-24">
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <span className="eyebrow-label">THE SOHFAN DIFFERENCE</span>
                <span
                  className="h-px w-12 bg-[#A67C52]/50"
                  aria-hidden="true"
                />
              </div>

              <h2 className="mt-3 font-serif text-[32px] font-medium leading-[1.12] text-white sm:text-[42px] lg:text-[46px]">
                Thoughtful Details.
                <br />
                Lasting Comfort.
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-[#C9C1B5] sm:text-[15px]">
                Every piece is selected with care—natural cotton weaves, warm
                stone glazes, and muted earthy palettes—so your home feels
                calmly composed every single day.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#34332E] pt-7 sm:grid-cols-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#3B3932] bg-[#282723] text-[#A67C52]">
                    <Gem className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium tracking-wide text-[#F4EEE5]">
                      Premium Materials
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#A9A196]">
                      Natural fibres
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#3B3932] bg-[#282723] text-[#A67C52]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium tracking-wide text-[#F4EEE5]">
                      Timeless Design
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#A9A196]">
                      Quiet restraint
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#3B3932] bg-[#282723] text-[#A67C52]">
                    <HomeIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium tracking-wide text-[#F4EEE5]">
                      Made for Everyday
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#A9A196]">
                      Built to endure
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 border border-[#A67C52] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F4EEE5] transition-colors hover:bg-[#A67C52] hover:text-white"
                >
                  <span>Our Craft Story</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Customer Stories */}
      <CustomerStoriesSection />

      {/* 8. GEO & Search Concierge FAQ */}
      <HomeFaqSection />
    </>
  );
}
