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
    default: "SOHFAN | Home, Lifestyle & Curated Everyday Living",
    template: "SOHFAN | %s",
  },
  description:
    "Premium home and lifestyle products curated for beautiful everyday living. Shop cushions, throws, bedding, ceramics, and tableware with Cash on Delivery.",
  icons: {
    icon: SOHFAN_MEDIA.favicon,
    apple: SOHFAN_MEDIA.favicon,
  },
  openGraph: {
    title: "SOHFAN — Home / Lifestyle / More",
    description:
      "Premium home and lifestyle products curated for beautiful everyday living.",
    type: "website",
    siteName: "SOHFAN",
    images: [{ url: SOHFAN_MEDIA.homeHero, alt: "SOHFAN Living Collection" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SOHFAN — Home / Lifestyle / More",
    description:
      "Premium home and lifestyle products curated for beautiful everyday living.",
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
      lang="en"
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
