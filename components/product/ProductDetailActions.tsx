"use client";

import { useEffect, useState } from "react";
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Check,
  Share2,
} from "lucide-react";
import { useShopStore } from "@/store/use-shop-store";
import { cn } from "@/lib/utils";

const COLOR_HEX_MAP: Record<string, string> = {
  "warm ivory": "#EAE1D3",
  ivory: "#F4EEE5",
  cream: "#FBF9F5",
  bronze: "#A67C52",
  taupe: "#82786D",
  sand: "#D7C1A5",
  beige: "#D8CCBD",
  stone: "#B8B3AC",
  charcoal: "#20211F",
  olive: "#5C6352",
  terracotta: "#9E6346",
  espresso: "#4B3D30",
  oatmeal: "#E5DDD0",
  white: "#FFFFFF",
};

export function ProductDetailActions({
  productId,
  productName,
  stock,
  colors = [],
  sizes = [],
}: {
  productId: string;
  productName: string;
  stock: number;
  colors?: string[];
  sizes?: string[];
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string>(colors[0] || "");
  const [selectedSize, setSelectedSize] = useState<string>(sizes[0] || "");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const favouriteIds = useShopStore((s) => s.favouriteIds);
  const toggleFavouriteLocal = useShopStore((s) => s.toggleFavouriteLocal);
  const setCartCount = useShopStore((s) => s.setCartCount);
  const openAuthPrompt = useShopStore((s) => s.openAuthPrompt);
  const pushToast = useShopStore((s) => s.pushToast);

  const isFavourite = favouriteIds.includes(productId);
  const outOfStock = stock <= 0;

  useEffect(() => {
    fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "PRODUCT_VIEW",
        path: window.location.pathname,
        productId,
      }),
    }).catch(() => undefined);
  }, [productId]);

  async function handleAddToCart() {
    if (adding || outOfStock) return;
    setAdding(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });

      if (res.status === 401) {
        openAuthPrompt(
          "Sign in or create a SOHFAN account to add pieces to your shopping bag."
        );
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Could not add to bag",
          description: data.error || "Please try again.",
          variant: "error",
        });
        return;
      }

      if (typeof data.totalQuantity === "number") {
        setCartCount(data.totalQuantity);
      }
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
      const optionNotes = [selectedColor, selectedSize]
        .filter(Boolean)
        .join(" · ");
      pushToast({
        title: "Added to Bag",
        description: optionNotes
          ? `${quantity} × ${productName} (${optionNotes})`
          : `${quantity} × ${productName}`,
        variant: "success",
      });
    } catch {
      pushToast({
        title: "Network error",
        description: "Unable to add item right now.",
        variant: "error",
      });
    } finally {
      setAdding(false);
    }
  }

  async function handleFavourite() {
    if (togglingFav) return;
    setTogglingFav(true);
    try {
      const res = await fetch("/api/favourites/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.status === 401) {
        openAuthPrompt(
          "Sign in or create a SOHFAN account to save pieces to your favourites."
        );
        return;
      }
      const data = await res.json();
      if (res.ok) {
        toggleFavouriteLocal(productId, data.favourited);
        pushToast({
          title: data.favourited
            ? "Saved to Favourites"
            : "Removed from Favourites",
          description: productName,
          variant: "success",
        });
      }
    } finally {
      setTogglingFav(false);
    }
  }

  async function handleShare() {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: productName, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
      pushToast({
        title: "Link Copied",
        description: "Product link copied to your clipboard.",
        variant: "success",
      });
    } catch {
      // User cancelled share dialog or clipboard blocked
    }
  }

  return (
    <div className="space-y-4">
      {/* Interactive Palette Swatches */}
      {colors.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-[#82786D]">
            Palette:{" "}
            <span className="font-medium normal-case tracking-normal text-[#1D211F]">
              {selectedColor}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {colors.map((colorName) => {
              const active = selectedColor === colorName;
              const swatchHex =
                COLOR_HEX_MAP[colorName.trim().toLowerCase()] || "#C9B9A6";
              return (
                <button
                  key={colorName}
                  type="button"
                  onClick={() => setSelectedColor(colorName)}
                  title={colorName}
                  aria-label={`Select color ${colorName}`}
                  aria-pressed={active}
                  style={{ backgroundColor: swatchHex }}
                  className={cn(
                    "h-7 w-7 rounded-full border transition-all cursor-pointer",
                    active
                      ? "scale-110 border-[#20211F] ring-2 ring-[#795A3B] ring-offset-2 ring-offset-[#F4EEE5]"
                      : "border-[#D8CCBD] hover:scale-105"
                  )}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Dimension / Size Pills */}
      {sizes.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-[#82786D]">
            Dimensions / Size:
          </p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((sizeLabel) => {
              const active = selectedSize === sizeLabel;
              return (
                <button
                  key={sizeLabel}
                  type="button"
                  onClick={() => setSelectedSize(sizeLabel)}
                  aria-pressed={active}
                  className={cn(
                    "border px-3.5 py-1.5 text-xs transition-colors cursor-pointer",
                    active
                      ? "border-[#795A3B] bg-[#FBF9F5] font-medium text-[#171917]"
                      : "border-[#D8CCBD] bg-transparent text-[#514B43] hover:border-[#A67C52]"
                  )}
                >
                  {sizeLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Single-row Qty + Add to Cart + Wishlist */}
      <div className="flex items-stretch gap-2 pt-1 sm:gap-2.5">
        {/* Quantity Stepper */}
        <div className="flex h-11 shrink-0 items-center border border-[#D8CCBD] bg-[#FBF9F5] sm:h-12">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            disabled={outOfStock || quantity <= 1}
            className="flex h-full items-center px-2.5 text-[#514B43] hover:text-[#171917] disabled:opacity-40 cursor-pointer sm:px-3.5"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[1.75rem] text-center text-xs font-medium text-[#1D211F] sm:min-w-[2.25rem] sm:text-sm">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() =>
              setQuantity((q) => Math.min(Math.max(1, stock), q + 1, 20))
            }
            aria-label="Increase quantity"
            disabled={outOfStock || quantity >= Math.min(stock, 20)}
            className="flex h-full items-center px-2.5 text-[#514B43] hover:text-[#171917] disabled:opacity-40 cursor-pointer sm:px-3.5"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Primary Add to Cart */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={adding || outOfStock}
          className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 bg-[#4B3D30] px-4 text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#20211F] disabled:cursor-not-allowed disabled:bg-[#82786D]/50 cursor-pointer sm:h-12 sm:px-6 sm:text-xs"
        >
          {added ? (
            <>
              <Check className="h-4 w-4 shrink-0" />
              <span className="truncate">Added to Bag</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {outOfStock
                  ? "Out of Stock"
                  : adding
                  ? "Adding..."
                  : "Add to Cart"}
              </span>
            </>
          )}
        </button>

        {/* Favourite Heart */}
        <button
          type="button"
          onClick={handleFavourite}
          disabled={togglingFav}
          aria-label={
            isFavourite
              ? `Remove ${productName} from favourites`
              : `Add ${productName} to favourites`
          }
          aria-pressed={isFavourite}
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center border transition-colors cursor-pointer sm:h-12 sm:w-12",
            isFavourite
              ? "border-[#795A3B] bg-[#FBF9F5] text-[#795A3B]"
              : "border-[#D8CCBD] bg-[#FBF9F5] text-[#82786D] hover:border-[#795A3B] hover:text-[#795A3B]"
          )}
        >
          <Heart className={cn("h-4 w-4", isFavourite && "fill-[#795A3B]")} />
        </button>
      </div>

      {/* Micro Assurance & Share Link */}
      <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] text-[#82786D]">
        <span>Cash on Delivery &middot; Trackable Dispatch</span>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#514B43] transition-colors hover:text-[#795A3B] cursor-pointer"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span>{copiedLink ? "Copied" : "Share"}</span>
        </button>
      </div>
    </div>
  );
}
