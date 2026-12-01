import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { ShieldCheck, Truck, Sparkles } from "lucide-react";
import { SOHFAN_MEDIA } from "@/lib/constants/media";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageSrc?: string;
  imageAlt?: string;
  maxWidth?: "md" | "lg";
  children: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  imageSrc = SOHFAN_MEDIA.aboutStory,
  imageAlt = "SOHFAN curated linen and warm living interior",
  maxWidth = "md",
  children,
}: AuthShellProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 overflow-hidden border border-[#D8CCBD] bg-[#FBF9F5] shadow-[0_14px_40px_rgba(23,25,23,0.05)] lg:grid-cols-12">
        {/* Left Editorial Brand Panel (compact top strip on mobile, rich column on desktop) */}
        <div className="relative overflow-hidden border-b border-[#D8CCBD] bg-[#20211F] text-white lg:col-span-5 lg:border-b-0 lg:border-r">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover object-center opacity-55 lg:opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171917]/90 via-[#171917]/55 to-[#171917]/35" />

          <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-7 lg:p-10">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src={SOHFAN_MEDIA.mainLogo}
                alt="SOHFAN"
                width={28}
                height={28}
                className="h-7 w-7 object-contain brightness-110"
              />
              <span className="font-serif text-base font-medium tracking-[0.24em] text-[#FBF9F5]">
                SOHFAN
              </span>
            </Link>

            <div className="mt-5 lg:mt-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#D7C1A5]">
                HOME · LIFESTYLE · MORE
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-medium leading-snug text-[#FBF9F5] sm:text-3xl lg:mt-2 lg:text-[34px]">
                Quietly Crafted for
                <br className="hidden lg:inline" /> Everyday Living
              </h2>

              <ul className="mt-6 hidden space-y-3 border-t border-white/15 pt-5 text-xs text-[#EAE1D3] lg:block">
                <li className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#D7C1A5]" />
                  <span>Sync saved favourites across every device</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Truck className="h-4 w-4 shrink-0 text-[#D7C1A5]" />
                  <span>Track studio dispatch with a 12-digit reference</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#D7C1A5]" />
                  <span>Fast &amp; simple Cash on Delivery checkout</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-5 sm:p-9 lg:col-span-7 lg:p-12">
          <div
            className={
              maxWidth === "lg" ? "mx-auto w-full max-w-lg" : "mx-auto w-full max-w-md"
            }
          >
            <p className="eyebrow-label">{eyebrow}</p>
            <h1 className="mt-1.5 font-serif text-3xl font-medium text-[#171917] sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#514B43] sm:text-sm">
              {subtitle}
            </p>

            <div className="mt-6">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
