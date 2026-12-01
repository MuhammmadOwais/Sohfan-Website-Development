"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { useShopStore } from "@/store/use-shop-store";
import { formatCurrency, cn } from "@/lib/utils";
import type { SerializedProduct } from "@/lib/db/products";

export function ProductCard({
  product,
  showAddToCart = true,
  compact = false,
}: {
  product: SerializedProduct;
  showAddToCart?: boolean;
  compact?: boolean;
}) {
  const favouriteIds = useShopStore((s) => s.favouriteIds);
  const toggleFavouriteLocal = useShopStore((s) => s.toggleFavouriteLocal);
  const setCartCount = useShopStore((s) => s.setCartCount);
  const openAuthPrompt = useShopStore((s) => s.openAuthPrompt);
  const pushToast = useShopStore((s) => s.pushToast);

  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);

  const isFavourite = favouriteIds.includes(product.id);
  const primaryImage = product.images[0]?.secureUrl || "";
  const hasDiscount = product.discountPercent > 0;
  const outOfStock = product.stock <= 0;

  async function handleToggleFavourite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (togglingFav) return;
    setTogglingFav(true);

    try {
      const res = await fetch("/api/favourites/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });

      if (res.status === 401) {
        openAuthPrompt(
          "Please sign in or create a SOHFAN account to save pieces to your favourites."
        );
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Could not update favourites",
          description: data.error || "Please try again.",
          variant: "error",
        });
        return;
      }

      toggleFavouriteLocal(product.id, data.favourited);
      pushToast({
        title: data.favourited
          ? "Saved to Favourites"
          : "Removed from Favourites",
        description: product.name,
        variant: "success",
      });
    } catch {
      pushToast({
        title: "Network error",
        description: "Unable to update favourites right now.",
        variant: "error",
      });
    } finally {
      setTogglingFav(false);
    }
  }

  async function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (adding || outOfStock) return;
    setAdding(true);

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });

      if (res.status === 401) {
        openAuthPrompt(
          "Please sign in or create a SOHFAN account to add pieces to your shopping bag."
        );
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Unable to add to bag",
          description: data.error || "Please try again.",
          variant: "error",
        });
        return;
      }

      if (typeof data.totalQuantity === "number") {
        setCartCount(data.totalQuantity);
      }
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
      pushToast({
        title: "Added to Bag",
        description: product.name,
        variant: "success",
      });
    } catch {
      pushToast({
        title: "Network error",
        description: "Unable to update your shopping bag.",
        variant: "error",
      });
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="group flex flex-col border border-[#D8CCBD]/60 bg-[#FBF9F5] transition-colors hover:border-[#A67C52]/60">
      <div
        className={cn(
          "relative w-full overflow-hidden bg-[#EFE7DB]",
          compact ? "aspect-square" : "aspect-[4/5]"
        )}
      >
        <Link
          href={`/shop/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={product.images[0]?.alt || product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[#82786D]">
              SOHFAN
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="bg-[#20211F] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
              -{product.discountPercent}%
            </span>
          )}
          {outOfStock && (
            <span className="border border-[#D8CCBD] bg-[#FBF9F5]/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#514B43]">
              Sold Out
            </span>
          )}
        </div>

        {/* Favourite Heart Toggle */}
        <button
          type="button"
          onClick={handleToggleFavourite}
          disabled={togglingFav}
          aria-label={
            isFavourite
              ? `Remove ${product.name} from favourites`
              : `Add ${product.name} to favourites`
          }
          aria-pressed={isFavourite}
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FBF9F5]/90 backdrop-blur-[2px] transition-colors cursor-pointer",
            isFavourite
              ? "text-[#A67C52]"
              : "text-[#82786D] hover:text-[#A67C52]"
          )}
        >
          <Heart
            className={cn("h-4 w-4", isFavourite && "fill-[#A67C52]")}
          />
        </button>
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col justify-between",
          compact ? "p-2.5 sm:p-3.5" : "p-4"
        )}
      >
        <div>
          {!compact && (
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#82786D]">
              {product.category}
            </p>
          )}
          <Link
            href={`/shop/${product.slug}`}
            className={cn("block", !compact && "mt-1")}
          >
            <h3
              className={cn(
                "font-sans font-medium leading-snug text-[#292925] transition-colors group-hover:text-[#A67C52]",
                compact
                  ? "line-clamp-1 text-xs sm:text-[14px]"
                  : "text-[15px] sm:text-[17px]"
              )}
            >
              {product.name}
            </h3>
          </Link>

          <div
            className={cn(
              "flex items-baseline gap-1.5 sm:gap-2",
              compact ? "mt-0.5 sm:mt-1" : "mt-1.5"
            )}
          >
            {hasDiscount ? (
              <>
                <span
                  className={cn(
                    "font-medium text-[#514B43]",
                    compact ? "text-[11px] sm:text-[13px]" : "text-sm"
                  )}
                >
                  {formatCurrency(product.salePrice, product.currency)}
                </span>
                <span
                  className={cn(
                    "text-[#82786D] line-through",
                    compact ? "text-[10px] sm:text-xs" : "text-xs"
                  )}
                >
                  {formatCurrency(product.price, product.currency)}
                </span>
              </>
            ) : (
              <span
                className={cn(
                  "font-medium text-[#514B43]",
                  compact ? "text-[11px] sm:text-[13px]" : "text-sm"
                )}
              >
                {formatCurrency(product.price, product.currency)}
              </span>
            )}
          </div>
        </div>

        {showAddToCart && (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={adding || outOfStock}
            className={cn(
              "flex w-full items-center justify-center gap-2 text-white transition-colors disabled:cursor-not-allowed disabled:bg-[#82786D]/50 cursor-pointer",
              compact
                ? "mt-2.5 bg-[#4B3D30] px-3 py-2 text-[11px] font-medium tracking-[0.04em] hover:bg-[#795A3B] sm:mt-3 sm:py-2"
                : "mt-4 bg-[#20211F] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] hover:bg-[#A67C52]"
            )}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                {!compact && <ShoppingBag className="h-3.5 w-3.5" />}
                <span>
                  {outOfStock
                    ? "Unavailable"
                    : adding
                    ? "Adding..."
                    : "Add to Cart"}
                </span>
              </>
            )}
          </button>
        )}
      </div>
    </article>
  );
}
