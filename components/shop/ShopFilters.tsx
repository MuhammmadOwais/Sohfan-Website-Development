"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { SlidersHorizontal, X, Search, ChevronDown } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/lib/constants/media";
import { cn } from "@/lib/utils";

const PRICE_RANGES = [
  { id: "0-2000", label: "PKR 0 – 2,000" },
  { id: "2001-5000", label: "PKR 2,001 – 5,000" },
  { id: "5001-10000", label: "PKR 5,001 – 10,000" },
  { id: "10001+", label: "PKR 10,001+" },
];

const DEFAULT_COLOR_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: "Warm Ivory", hex: "#EAE1D3" },
  { name: "Bronze", hex: "#A67C52" },
  { name: "Taupe", hex: "#82786D" },
  { name: "Sand", hex: "#D7C1A5" },
  { name: "Charcoal", hex: "#20211F" },
];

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
};

const DEFAULT_SIZES = ["Small", "Medium", "Large"];

interface ShopCatalogShellProps {
  categoryCounts: Record<string, number>;
  availableColors?: string[];
  availableSizes?: string[];
  heading: string;
  productCount: number;
  searchQuery?: string;
  children: ReactNode;
}

export function ShopCatalogShell({
  categoryCounts,
  availableColors = [],
  availableSizes = [],
  heading,
  productCount,
  searchQuery,
  children,
}: ShopCatalogShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCategory = searchParams.get("category") || "all";
  const activePrice = searchParams.get("priceRange") || "";
  const activeSale = searchParams.get("sale") === "1";
  const activeColor = searchParams.get("color") || "";
  const activeSize = searchParams.get("size") || "";
  const activeSort = searchParams.get("sort") || "featured";
  const [queryInput, setQueryInput] = useState(searchParams.get("q") || "");

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const activeFilterCount = [
    activeCategory !== "all" ? activeCategory : "",
    activePrice,
    activeSale ? "1" : "",
    activeColor,
    activeSize,
    searchQuery || "",
  ].filter(Boolean).length;

  const colorOptions =
    availableColors.length > 0
      ? availableColors.map((name) => ({
          name,
          hex: COLOR_HEX_MAP[name.toLowerCase()] || "#C9B9A6",
        }))
      : DEFAULT_COLOR_SWATCHES;

  const sizeOptions =
    availableSizes.length > 0 ? availableSizes : DEFAULT_SIZES;

  function updateParam(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === "all") next.delete(k);
      else next.set(k, v);
    }
    router.push(`/shop${next.toString() ? `?${next.toString()}` : ""}`);
  }

  function clearAll() {
    setQueryInput("");
    router.push("/shop");
    setMobileOpen(false);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam({ q: queryInput.trim() || null });
  }

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* Search inside Shop */}
      <form onSubmit={handleSearchSubmit}>
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#171917]">
          Search
        </p>
        <div className="flex border border-[#D8CCBD] bg-white">
          <input
            type="search"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Search products..."
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-[#1D211F] placeholder:text-[#82786D] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Apply search filter"
            className="px-3 text-[#514B43] hover:text-[#795A3B] cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>

      {/* Categories with Checkboxes matching design */}
      <div>
        <p className="mb-2.5 text-xs font-medium text-[#171917]">Category</p>
        <div className="space-y-2">
          {PRODUCT_CATEGORIES.map((cat) => {
            const checked = activeCategory === cat;
            return (
              <label
                key={cat}
                className="flex cursor-pointer items-center gap-2.5 text-xs text-[#514B43] hover:text-[#171917]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => updateParam({ category: checked ? null : cat })}
                  className="h-3.5 w-3.5 rounded-[2px] border-[#C5B9AA] accent-[#4B3D30]"
                />
                <span className={checked ? "font-medium text-[#171917]" : ""}>
                  {cat}{" "}
                  <span className="text-[#82786D]">
                    ({categoryCounts[cat] || 0})
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-[#D8CCBD]/60 pt-5">
        <p className="mb-2.5 text-xs font-medium text-[#171917]">Price Range</p>
        <div className="space-y-2">
          {PRICE_RANGES.map((range) => {
            const checked = activePrice === range.id;
            return (
              <label
                key={range.id}
                className="flex cursor-pointer items-center gap-2.5 text-xs text-[#514B43] hover:text-[#171917]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    updateParam({ priceRange: checked ? null : range.id })
                  }
                  className="h-3.5 w-3.5 rounded-[2px] border-[#C5B9AA] accent-[#4B3D30]"
                />
                <span className={checked ? "font-medium text-[#171917]" : ""}>
                  {range.label}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Color Swatches */}
      <div className="border-t border-[#D8CCBD]/60 pt-5">
        <p className="mb-2.5 text-xs font-medium text-[#171917]">Color</p>
        <div className="flex flex-wrap gap-2.5">
          {colorOptions.map((c) => {
            const selected =
              activeColor.toLowerCase() === c.name.toLowerCase();
            return (
              <button
                key={c.name}
                type="button"
                title={c.name}
                aria-label={`Filter by color ${c.name}`}
                aria-pressed={selected}
                onClick={() =>
                  updateParam({ color: selected ? null : c.name })
                }
                style={{ backgroundColor: c.hex }}
                className={cn(
                  "h-6 w-6 rounded-full border transition-transform cursor-pointer",
                  selected
                    ? "scale-110 border-[#20211F] ring-2 ring-[#795A3B] ring-offset-2 ring-offset-[#FBF9F5]"
                    : "border-[#D8CCBD] hover:scale-105"
                )}
              />
            );
          })}
        </div>
      </div>

      {/* Size Checkboxes */}
      <div className="border-t border-[#D8CCBD]/60 pt-5">
        <p className="mb-2.5 text-xs font-medium text-[#171917]">Size</p>
        <div className="space-y-2">
          {sizeOptions.map((sz) => {
            const checked = activeSize.toLowerCase() === sz.toLowerCase();
            return (
              <label
                key={sz}
                className="flex cursor-pointer items-center gap-2.5 text-xs text-[#514B43] hover:text-[#171917]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    updateParam({ size: checked ? null : sz })
                  }
                  className="h-3.5 w-3.5 rounded-[2px] border-[#C5B9AA] accent-[#4B3D30]"
                />
                <span className={checked ? "font-medium text-[#171917]" : ""}>
                  {sz}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Offers */}
      <div className="border-t border-[#D8CCBD]/60 pt-5">
        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#514B43] hover:text-[#171917]">
          <input
            type="checkbox"
            checked={activeSale}
            onChange={() => updateParam({ sale: activeSale ? null : "1" })}
            className="h-3.5 w-3.5 rounded-[2px] border-[#C5B9AA] accent-[#4B3D30]"
          />
          <span className={activeSale ? "font-medium text-[#171917]" : ""}>
            On Sale Only
          </span>
        </label>
      </div>

      <button
        type="button"
        onClick={clearAll}
        className="w-full bg-[#4B3D30] py-2.5 text-xs font-medium tracking-[0.06em] text-white transition-colors hover:bg-[#20211F] cursor-pointer"
      >
        Clear Filters
      </button>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
      {/* Desktop Filter Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="border border-[#D8CCBD]/80 bg-[#FBF9F5] p-6">
          <h2 className="font-serif text-xl font-medium text-[#171917]">
            Filter Products
          </h2>
          <div className="mt-4 border-t border-[#D8CCBD]/70 pt-4">
            {filterSidebarContent}
          </div>
        </div>
      </aside>

      {/* Main Products Column */}
      <div className="min-w-0 flex-1">
        {/* Unified Desktop + Mobile Header Bar */}
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#D8CCBD]/70 pb-3.5">
          <div className="min-w-0">
            <h2 className="font-serif text-xl font-medium text-[#171917] sm:text-2xl">
              {heading}{" "}
              <span className="font-sans text-xs font-normal text-[#82786D]">
                <span className="sm:hidden">({productCount})</span>
                <span className="hidden sm:inline">
                  ({productCount} products)
                </span>
              </span>
            </h2>
            {searchQuery && (
              <p className="mt-0.5 truncate text-xs text-[#514B43]">
                Showing results for &ldquo;{searchQuery}&rdquo;
              </p>
            )}
          </div>

          {/* Desktop Sort Dropdown */}
          <div className="relative hidden items-center lg:flex">
            <select
              aria-label="Sort products"
              value={activeSort}
              onChange={(e) => updateParam({ sort: e.target.value })}
              className="appearance-none border border-[#D8CCBD] bg-[#FBF9F5] py-2 pl-3.5 pr-9 text-xs text-[#1D211F] focus:border-[#795A3B] focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort by: Featured</option>
              <option value="newest">Sort by: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#82786D]"
            />
          </div>

          {/* Mobile Compact Sort + Filter Trigger (matches mockup row) */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <div className="relative">
              <select
                aria-label="Sort products"
                value={activeSort}
                onChange={(e) => updateParam({ sort: e.target.value })}
                className="appearance-none border border-[#D8CCBD]/80 bg-[#FBF9F5] py-1.5 pl-2.5 pr-6 text-[11px] text-[#514B43] focus:border-[#795A3B] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Low-High</option>
                <option value="price_desc">High-Low</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#82786D]"
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open product filters"
              className="relative inline-flex h-8 w-8 items-center justify-center border border-[#D8CCBD]/80 bg-[#FBF9F5] text-[#1D211F] transition-colors hover:border-[#795A3B] cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#4B3D30]" />
              {activeFilterCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#4B3D30] px-1 text-[9px] font-medium text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Product Grid or Empty State rendered by Server Component */}
        {children}
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Products"
        >
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-4/5 max-w-xs flex-col bg-[#FBF9F5]">
            <div className="flex items-center justify-between border-b border-[#D8CCBD] px-5 py-4">
              <h2 className="font-serif text-xl font-medium text-[#171917]">
                Filter Products
              </h2>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
                className="p-1 text-[#514B43] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {filterSidebarContent}
            </div>
            <div className="border-t border-[#D8CCBD] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-full bg-[#20211F] py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white cursor-pointer"
              >
                Show Results ({productCount})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
