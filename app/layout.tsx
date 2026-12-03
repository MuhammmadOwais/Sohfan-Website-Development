import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { SOHFAN_MEDIA } from "@/lib/constants/media";
import { getServerSession } from "@/lib/auth/session";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { SohfanProviders } from "@/components/providers/SohfanProviders";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "SOHFAN | Luxury Home, Lifestyle & Self-Care Store USA",
    template: "%s | SOHFAN",
  },
  description:
    "Shop SOHFAN — the US online storefront for curated home textiles, linen cushions, organic cotton bedding, throws, ceramic decor, tableware, and bath & spa essentials. Headquartered in Chesterfield, MO with nationwide US delivery and Cash on Delivery.",
  applicationName: "SOHFAN",
  category: "shopping",
  keywords: [
    "SOHFAN",
    "SOHFAN store",
    "SOHFAN ecommerce store",
    "SOHFAN USA",
    "SOHFAN home lifestyle",
    "luxury home essentials USA",
    "linen cushion covers",
    "organic cotton bedding USA",
    "textured throw blankets",
    "artisanal stoneware tableware",
    "ceramic home decor USA",
    "bath spa and self care essentials",
    "Chesterfield MO lifestyle studio",
    "Cash on Delivery home store USA",
  ],
  authors: [{ name: "SOHFAN Studio", url: appUrl }],
  creator: "SOHFAN LLC",
  publisher: "SOHFAN LLC",
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: SOHFAN_MEDIA.favicon,
    apple: SOHFAN_MEDIA.favicon,
  },
  openGraph: {
    title: "SOHFAN — US Home, Lifestyle & Everyday Living Store",
    description:
      "Curated linen cushions, organic bedding, throws, ceramics, tableware, and bath & spa rituals. Nationwide US delivery from Chesterfield, MO with Cash on Delivery.",
    type: "website",
    locale: "en_US",
    url: appUrl,
    siteName: "SOHFAN",
    images: [
      {
        url: SOHFAN_MEDIA.homeHero,
        width: 1200,
        height: 630,
        alt: "SOHFAN US Luxury Home & Lifestyle Collection",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SOHFAN — Home, Lifestyle & Self-Care Store USA",
    description:
      "Curated linen textiles, stoneware ceramics, bedding, throws, and bath & spa essentials crafted for warm US homes.",
    images: [SOHFAN_MEDIA.homeHero],
  },
};

async function getInitialShopBadges(userId?: string): Promise<{
  cartCount: number;
  favouriteIds: string[];
}> {
  if (!userId || !isMongoConfigured()) {
    return { cartCount: 0, favouriteIds: [] };
  }
  try {
    const [cartsCol, favsCol] = await Promise.all([
      collections.carts(),
      collections.favourites(),
    ]);
    const [cart, favs] = await Promise.all([
      cartsCol.findOne({ userId }),
      favsCol.find({ userId }).project({ productId: 1 }).toArray(),
    ]);
    const cartCount = (cart?.items || []).reduce(
      (sum, item) => sum + (item.quantity || 0),
      0
    );
    const favouriteIds = favs.map((f) => String(f.productId));
    return { cartCount, favouriteIds };
  } catch {
    return { cartCount: 0, favouriteIds: [] };
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession();
  const badges = await getInitialShopBadges(session?.user.id);

  return (
    <html
      lang="en-US"
      className={`${cormorant.variable} ${dmSans.variable}`}
    >
      <body className="min-h-screen bg-[#F4EEE5] text-[#1D211F] antialiased">
        <SohfanProviders
          initialCartCount={badges.cartCount}
          initialFavouriteIds={badges.favouriteIds}
        >
          {children}
        </SohfanProviders>
      </body>
    </html>
  );
}
