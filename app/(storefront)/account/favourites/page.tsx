import type { Metadata } from "next";
import Link from "next/link";
import { ObjectId } from "mongodb";
import { Heart, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { serializeProduct, type SerializedProduct } from "@/lib/db/products";
import { ProductCard } from "@/components/product/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved Favourites",
};

async function getUserFavouriteProducts(
  userId: string
): Promise<SerializedProduct[]> {
  if (!isMongoConfigured()) return [];
  const [favsCol, productsCol] = await Promise.all([
    collections.favourites(),
    collections.products(),
  ]);

  const favs = await favsCol
    .find({ userId })
    .sort({ createdAt: -1 })
    .toArray();
  if (!favs.length) return [];

  const ids = favs.map((f) => f.productId);
  const objectIds = ids
    .filter((id) => ObjectId.isValid(id))
    .map((id) => new ObjectId(id));

  const docs = await productsCol
    .find({
      published: true,
      $or: [
        { _id: { $in: ids } },
        ...(objectIds.length > 0
          ? [{ _id: { $in: objectIds as unknown as string[] } }]
          : []),
      ],
    })
    .toArray();

  return docs.map(serializeProduct);
}

export default async function FavouritesPage() {
  const session = await getServerSession();

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center sm:px-6 sm:py-20">
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-7 sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4EEE5] text-[#795A3B]">
            <Heart className="h-6 w-6 stroke-[1.5]" />
          </div>
          <p className="eyebrow-label mt-4">WISHLIST</p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#171917] sm:text-4xl">
            Sign In to Save Favourites
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#514B43]">
            Create an account or sign in to curate your personal wishlist of
            SOHFAN pieces across devices.
          </p>

          <div className="mt-5 flex justify-center border-y border-[#D8CCBD]/70 py-3 text-[11px] text-[#82786D]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#A67C52]" />
              Save linen cushions, throws, and stoneware for later
            </span>
          </div>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/auth/sign-in"
              className="inline-flex items-center justify-center gap-2 bg-[#4B3D30] px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#20211F]"
            >
              <span>Sign In</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/auth/sign-up"
              className="inline-flex items-center justify-center border border-[#D8CCBD] bg-white px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1D211F] transition-colors hover:border-[#795A3B]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const products = await getUserFavouriteProducts(session.user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#D8CCBD] pb-5 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/account"
            className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#82786D] transition-colors hover:text-[#795A3B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Account</span>
          </Link>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="font-serif text-3xl font-medium text-[#171917] sm:text-4xl">
              Saved Favourites
            </h1>
            <span className="text-xs text-[#82786D]">
              ({products.length} {products.length === 1 ? "piece" : "pieces"}{" "}
              curated)
            </span>
          </div>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 border border-[#D8CCBD] bg-[#FBF9F5] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#1D211F] transition-colors hover:border-[#795A3B] hover:text-[#795A3B] self-start sm:self-auto"
        >
          <span>Explore Shop</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      ) : (
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-8 text-center sm:p-14">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4EEE5] text-[#795A3B]">
            <Heart className="h-6 w-6 stroke-[1.5]" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-medium text-[#171917] sm:text-3xl">
            No Saved Favourites Yet
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#514B43]">
            Tap the heart icon on any cushion, woven throw, or stoneware piece in
            our shop to build your curated collection here.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 bg-[#4B3D30] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#20211F]"
          >
            <span>Browse Collection</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
