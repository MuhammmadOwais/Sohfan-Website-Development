import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin } from "lucide-react";
import { SOHFAN_MEDIA } from "@/lib/constants/media";
import { NewsletterForm } from "./NewsletterForm";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Contact" },
  { href: "/account/orders", label: "Track Order" },
];

const CARE_LINKS = [
  { href: "/shipping", label: "Shipping Policy" },
  { href: "/returns", label: "Returns Policy" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#20211F] pb-16 text-[#F4EEE5] md:pb-0">
      {/* Desktop Footer */}
      <div className="mx-auto hidden max-w-7xl px-6 py-14 md:block lg:px-8">
        <div className="grid grid-cols-12 gap-8 border-b border-[#34332E] pb-12">
          {/* Brand + Inline Contact Strip */}
          <div className="col-span-5 flex flex-col justify-between pr-4">
            <div>
              <Link href="/" className="inline-flex items-center gap-3.5">
                <Image
                  src={SOHFAN_MEDIA.navLogo}
                  alt="SOHFAN"
                  width={36}
                  height={36}
                  className="h-9 w-9 object-contain"
                />
                <span className="h-6 w-px bg-[#44423B]" aria-hidden="true" />
                <span className="font-serif text-[22px] font-medium tracking-[0.24em] text-white">
                  SOHFAN
                </span>
              </Link>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#C9C1B5]">
                Thoughtfully curated home textiles, tableware, and sculptural
                objects crafted to bring quiet warmth to everyday living.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#34332E] pt-5 text-[11px] text-[#C9C1B5]">
              <a
                href="tel:+13149049538"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#A67C52]"
              >
                <Phone className="h-3.5 w-3.5 text-[#A67C52]" />
                <span>+1 (314) 904-9538</span>
              </a>
              <span className="text-[#44423B]">|</span>
              <a
                href="mailto:support@sohfan.com"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#A67C52]"
              >
                <Mail className="h-3.5 w-3.5 text-[#A67C52]" />
                <span>support@sohfan.com</span>
              </a>
              <span className="text-[#44423B]">|</span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#A67C52]" />
                <span>Chesterfield 63017 MO US</span>
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-span-2 border-l border-[#34332E] pl-6 lg:pl-8">
            <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#D7C1A5]">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-[#C9C1B5]">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[#A67C52]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div className="col-span-2 border-l border-[#34332E] pl-6 lg:pl-8">
            <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#D7C1A5]">
              Customer Care
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-[#C9C1B5]">
              {CARE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[#A67C52]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Stay Connected */}
          <div className="col-span-3 border-l border-[#34332E] pl-6 lg:pl-8">
            <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#D7C1A5]">
              Stay Connected
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-[#C9C1B5]">
              Subscribe to receive new collection announcements, seasonal
              arrivals, and studio notes.
            </p>
            <div className="mt-4">
              <NewsletterForm source="footer" variant="dark" />
            </div>
          </div>
        </div>

        {/* Centered Copyright on Desktop */}
        <div className="pt-7 text-center text-xs text-[#A9A196]">
          <p>&copy; {year} SOHFAN. All rights reserved.</p>
        </div>
      </div>

      {/* Compact Mobile Footer */}
      <div className="mx-auto max-w-md px-4 py-5 md:hidden">
        {/* Compact Brand Header */}
        <div className="flex items-center justify-center gap-2.5 border-b border-[#34332E] pb-3.5">
          <Image
            src={SOHFAN_MEDIA.navLogo}
            alt="SOHFAN"
            width={28}
            height={28}
            className="h-7 w-7 object-contain"
          />
          <span className="font-serif text-lg font-medium tracking-[0.22em] text-white">
            SOHFAN
          </span>
        </div>

        {/* Compact 2-Column Links */}
        <div className="grid grid-cols-2 gap-4 border-b border-[#34332E] py-4 text-xs">
          <div>
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#D7C1A5]">
              Explore
            </p>
            <ul className="space-y-1.5 text-[#C9C1B5]">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[#A67C52]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#D7C1A5]">
              Customer Care
            </p>
            <ul className="space-y-1.5 text-[#C9C1B5]">
              {CARE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[#A67C52]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Compact Newsletter */}
        <div className="border-b border-[#34332E] py-3.5">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <h3 className="font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#D7C1A5]">
              Stay Connected
            </h3>
            <span className="text-[11px] text-[#A9A196]">
              New arrivals &amp; notes
            </span>
          </div>
          <NewsletterForm source="footer" variant="dark-muted" />
        </div>

        {/* Compact Contact & Copyright */}
        <div className="space-y-1.5 pt-3.5 text-center text-[11px] text-[#C9C1B5]">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            <a
              href="tel:+13149049538"
              className="inline-flex items-center gap-1 hover:text-[#A67C52]"
            >
              <Phone className="h-3 w-3 text-[#A67C52]" />
              <span>+1 (314) 904-9538</span>
            </a>
            <span className="text-[#44423B]">|</span>
            <a
              href="mailto:support@sohfan.com"
              className="inline-flex items-center gap-1 hover:text-[#A67C52]"
            >
              <Mail className="h-3 w-3 text-[#A67C52]" />
              <span>support@sohfan.com</span>
            </a>
          </div>
          <p className="inline-flex items-center justify-center gap-1 text-[#A9A196]">
            <MapPin className="h-3 w-3 text-[#A67C52]" />
            <span>Chesterfield 63017 MO US</span>
          </p>
          <p className="pt-1.5 text-[11px] text-[#82786D]">
            &copy; {year} SOHFAN. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
