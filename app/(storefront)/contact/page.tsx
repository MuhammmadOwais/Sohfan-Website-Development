import type { Metadata } from "next";
import Image from "next/image";
import { MapPin, Phone, Mail, MessageCircle, ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { SOHFAN_MEDIA } from "@/lib/constants/media";

export const metadata: Metadata = {
  title: "Contact Us — SOHFAN Studio Chesterfield, MO USA",
  description:
    "Connect with the SOHFAN studio concierge in Chesterfield 63017 MO US (+1 314-904-9538, support@sohfan.com) for product guidance, Cash on Delivery order support, and styling inquiries.",
  alternates: {
    canonical: "/contact",
  },
};

const CONTACT_DETAILS = [
  {
    icon: MapPin,
    label: "Visit Our Store",
    primary: "Chesterfield 63017 MO US",
    secondary: undefined,
    href: "https://maps.google.com/?q=Chesterfield+63017+MO+US",
    external: true,
  },
  {
    icon: Phone,
    label: "Call Us",
    primary: "+1 (314) 904-9538",
    secondary: "Mon – Sat, 10:00 AM – 7:00 PM",
    href: "tel:+13149049538",
    external: false,
  },
  {
    icon: Mail,
    label: "Email Us",
    primary: "support@sohfan.com",
    secondary: "We reply within 24 hours",
    href: "mailto:support@sohfan.com",
    external: false,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    primary: "+1 (314) 904-9538",
    secondary: "Studio concierge chat",
    href: "tel:+13149049538",
    external: false,
  },
] as const;

export default function ContactPage() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "HomeGoodsStore"],
    name: "SOHFAN",
    url: `${appUrl}/contact`,
    telephone: "+1-314-904-9538",
    email: "support@sohfan.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Chesterfield",
      addressLocality: "Chesterfield",
      addressRegion: "MO",
      postalCode: "63017",
      addressCountry: "US",
    },
    areaServed: "US",
    openingHours: "Mo-Sa 10:00-19:00",
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      {/* 1. Editorial Hero — compact on mobile, generous on desktop */}
      <section className="relative overflow-hidden border-b border-[#D8CCBD] bg-[#EAE1D3]">
        <div className="relative mx-auto min-h-[190px] max-w-[1600px] sm:min-h-[260px] lg:min-h-[380px]">
          <Image
            src={SOHFAN_MEDIA.contactHero}
            alt="Warm sunlit SOHFAN interior with ceramic vase and candle"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4EEE5]/95 via-[#F4EEE5]/80 to-[#F4EEE5]/20 sm:to-transparent" />
          <div className="relative z-10 mx-auto flex min-h-[190px] max-w-7xl flex-col justify-center px-4 py-7 sm:min-h-[260px] sm:px-6 sm:py-10 lg:min-h-[380px] lg:px-8 lg:py-12">
            <div className="max-w-lg">
              <p className="eyebrow-label">GET IN TOUCH</p>
              <h1 className="mt-1.5 font-serif text-3xl font-medium leading-[1.1] text-[#171917] sm:mt-2 sm:text-4xl lg:text-5xl">
                We&apos;d Love to
                <br />
                Hear From You
              </h1>
              <p className="mt-2.5 text-xs leading-relaxed text-[#514B43] sm:mt-4 sm:text-sm lg:text-base">
                Whether you have a question about a piece, need order
                assistance, or simply wish to connect—we are here for you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Desktop 4-Column Store Contact Strip (mobile places info cleanly between form and map) */}
      <section className="hidden border-b border-[#D8CCBD] bg-[#FBF9F5] lg:block">
        <div className="mx-auto grid max-w-7xl grid-cols-4 divide-x divide-[#D8CCBD]/70">
          {CONTACT_DETAILS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3.5 px-6 py-6">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 stroke-[1.5] text-[#A67C52]" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#171917]">
                    {item.label}
                  </p>
                  <a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className="mt-1 inline-block text-xs leading-relaxed text-[#514B43] transition-colors hover:text-[#795A3B]"
                  >
                    {item.primary}
                  </a>
                  {item.secondary && (
                    <p className="text-[11px] text-[#82786D]">{item.secondary}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Mobile Order: Heading + Form -> Informations -> Live Map | Desktop Order: Left Form / Right Map + Support */}
      <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-12">
          {/* Form Column (first on mobile & desktop) */}
          <div className="lg:col-span-5">
            <p className="eyebrow-label">SEND US A MESSAGE</p>
            <h2 className="mt-1.5 font-serif text-2xl font-medium tracking-tight text-[#171917] sm:mt-2 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Let&apos;s Connect
            </h2>
            <p className="mt-1.5 mb-4 text-xs leading-relaxed text-[#514B43] sm:mt-2.5 sm:mb-6 sm:text-sm">
              Fill out the form below and we&apos;ll get back to you as soon as
              possible.
            </p>
            <ContactForm />
          </div>

          {/* Mobile/Tablet Compact Informations Block (positioned strictly between Form and Map) */}
          <div className="lg:hidden">
            <div className="grid grid-cols-2 gap-px border border-[#D8CCBD] bg-[#D8CCBD]">
              {CONTACT_DETAILS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="bg-[#FBF9F5] p-3.5 sm:p-4">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 stroke-[1.5] text-[#A67C52]" />
                      <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#171917]">
                        {item.label}
                      </p>
                    </div>
                    <a
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      className="mt-1.5 block break-words text-xs font-medium leading-snug text-[#514B43] transition-colors hover:text-[#795A3B]"
                    >
                      {item.primary}
                    </a>
                    {item.secondary && (
                      <p className="mt-0.5 text-[10px] leading-tight text-[#82786D]">
                        {item.secondary}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Live Map (+ Desktop-only Editorial Support Card) */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {/* Live Interactive Studio Map + Floating Overlay Card */}
            <div className="relative overflow-hidden border border-[#D8CCBD] bg-[#EAE1D3]">
              <div className="relative h-[200px] w-full sm:h-[265px]">
                <iframe
                  title="SOHFAN Studio Location — Chesterfield 63017 MO US"
                  src="https://maps.google.com/maps?q=Chesterfield,MO+63017,US&t=&z=13&ie=UTF8&iwloc=&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0 grayscale-[35%] sepia-[18%] contrast-[0.96] brightness-[1.01]"
                />
                <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#D8CCBD]/40" />
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#D8CCBD] bg-[#FBF9F5]/95 p-3.5 sm:block sm:absolute sm:right-5 sm:top-1/2 sm:w-[272px] sm:-translate-y-1/2 sm:border sm:p-5 sm:backdrop-blur-sm sm:shadow-[0_12px_30px_rgba(23,25,23,0.1)]">
                <div>
                  <div className="flex items-center gap-2">
                    <Image
                      src={SOHFAN_MEDIA.mainLogo}
                      alt="SOHFAN Logo"
                      width={22}
                      height={22}
                      className="h-5 w-5 object-contain sm:h-6 sm:w-6"
                    />
                    <span className="font-serif text-xs font-medium tracking-[0.2em] text-[#171917] sm:text-sm">
                      SOHFAN
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-snug text-[#514B43] sm:mt-2.5 sm:leading-relaxed">
                    Chesterfield 63017 MO US
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#82786D] sm:text-[11px]">
                    Mon – Sat · 10:00 AM – 7:00 PM
                  </p>
                </div>
                <a
                  href="https://maps.google.com/?q=Chesterfield+63017+MO+US"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 border-b border-[#A67C52] pb-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#1D211F] transition-colors hover:text-[#795A3B] sm:mt-3.5 sm:gap-2 sm:text-[11px]"
                >
                  <span>Get Directions</span>
                  <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Editorial Support Card (Desktop only — hidden in mobile mode) */}
            <div className="hidden overflow-hidden border border-[#D8CCBD] bg-[#FBF9F5] lg:grid lg:grid-cols-12">
              <div className="relative min-h-[235px] lg:col-span-5">
                <Image
                  src={SOHFAN_MEDIA.contactEditorial}
                  alt="SOHFAN living space styling"
                  fill
                  sizes="(max-width: 1024px) 100vw, 35vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-8 lg:col-span-7">
                <h3 className="font-serif text-[26px] font-medium leading-[1.2] text-[#171917]">
                  We&apos;re Here,
                  <br />
                  Whenever You Need Us
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#514B43]">
                  Our team is always ready to assist with product inquiries,
                  order support, or any other questions you may have.
                </p>
                <div className="mt-5 flex items-center gap-2.5" aria-hidden="true">
                  <span className="h-px w-6 bg-[#D8CCBD]" />
                  <span className="h-2 w-2 rotate-45 bg-[#A67C52]" />
                  <span className="h-px w-6 bg-[#D8CCBD]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
