"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  Shield,
  Home as HomeIcon,
  Store,
} from "lucide-react";
import { SOHFAN_MEDIA, PRODUCT_CATEGORIES } from "@/lib/constants/media";
import { useShopStore } from "@/store/use-shop-store";
import { canAccessAdminArea } from "@/lib/auth/rbac";
import type { AuthenticatedUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/shop", label: "Shop", hasDropdown: true },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  user,
  freeShippingThreshold = 1000,
  currency = "USD",
}: {
  user: AuthenticatedUser | null;
  freeShippingThreshold?: number;
  currency?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [openedMenuPath, setOpenedMenuPath] = useState<string | null>(null);
  const [openedSearchPath, setOpenedSearchPath] = useState<string | null>(null);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [mobileShopExpanded, setMobileShopExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const cartCount = useShopStore((s) => s.cartCount);
  const favouriteCount = useShopStore((s) => s.favouriteIds.length);

  const mobileMenuOpen = openedMenuPath === pathname;
  const searchOpen = openedSearchPath === pathname;

  function setMobileMenuOpen(open: boolean) {
    setOpenedMenuPath(open ? pathname : null);
  }

  function setSearchOpen(open: boolean) {
    setOpenedSearchPath(open ? pathname : null);
  }

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenedMenuPath(null);
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
    setSearchOpen(false);
    setMobileMenuOpen(false);
  }

  return (
    <>
      {/* Top Luxury Announcement Bar */}
      <div className="bg-[#20211F] px-4 py-2 text-center text-[11px] tracking-[0.08em] text-[#F4EEE5]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span>
            Complimentary shipping on orders over {currency}{" "}
            {freeShippingThreshold.toLocaleString("en-US")}
          </span>
          <span className="hidden text-[#A67C52] sm:inline">|</span>
          <span className="hidden sm:inline">Cash on Delivery Nationwide</span>
          <span className="hidden text-[#A67C52] md:inline">|</span>
          <span className="hidden md:inline">Curated Premium Quality</span>
        </div>
      </div>

      {/* Floating Pill Sticky Header */}
      <header className="sticky top-0 z-40 px-3 pt-3 pb-1 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex h-[62px] items-center justify-between rounded-[20px] border border-[#D8CCBD]/80 bg-[#FBF9F5]/95 px-4 shadow-[0_8px_28px_rgba(29,33,31,0.06)] backdrop-blur-md sm:h-[66px] sm:px-6">
            {/* Left Group: Mobile Hamburger + Brand Logo + Divider + Wordmark */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="p-1 text-[#292925] transition-colors hover:text-[#A67C52] lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5 stroke-[1.6]" />
              </button>

              <span
                className="h-5 w-px bg-[#D8CCBD] lg:hidden"
                aria-hidden="true"
              />

              <Link
                href="/"
                className="flex items-center gap-3 focus-visible:outline-none"
              >
                <Image
                  src={SOHFAN_MEDIA.navLogo}
                  alt="SOHFAN emblem"
                  width={34}
                  height={34}
                  className="h-8 w-8 object-contain"
                  priority
                />
                <span
                  className="hidden h-6 w-px bg-[#D8CCBD] lg:block"
                  aria-hidden="true"
                />
                <span className="font-serif text-[19px] font-medium tracking-[0.22em] text-[#171917] sm:text-[21px]">
                  SOHFAN
                </span>
              </Link>
            </div>

            {/* Center Group: Desktop Navigation Links */}
            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-8 lg:flex"
            >
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);

                if (link.hasDropdown) {
                  return (
                    <div
                      key={link.href}
                      className="relative"
                      onMouseEnter={() => setShopDropdownOpen(true)}
                      onMouseLeave={() => setShopDropdownOpen(false)}
                    >
                      <div className="flex items-center gap-1">
                        <Link
                          href={link.href}
                          className={cn(
                            "relative py-1 text-[13px] font-medium tracking-[0.04em] transition-colors",
                            active
                              ? "text-[#171917] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:bg-[#A67C52]"
                              : "text-[#292925] hover:text-[#A67C52]"
                          )}
                        >
                          {link.label}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setShopDropdownOpen((prev) => !prev)
                          }
                          aria-label="Toggle shop categories"
                          aria-expanded={shopDropdownOpen}
                          className="p-0.5 text-[#514B43] hover:text-[#A67C52] cursor-pointer"
                        >
                          <ChevronDown
                            className={cn(
                              "h-3.5 w-3.5 transition-transform duration-200",
                              shopDropdownOpen && "rotate-180"
                            )}
                          />
                        </button>
                      </div>

                      {shopDropdownOpen && (
                        <div className="absolute left-1/2 top-full z-50 w-52 -translate-x-1/2 pt-3">
                          <div className="rounded-xl border border-[#D8CCBD] bg-[#FBF9F5] p-2 shadow-lg">
                            <Link
                              href="/shop"
                              onClick={() => setShopDropdownOpen(false)}
                              className="block rounded-lg px-3 py-2 text-xs font-medium text-[#171917] hover:bg-[#F4EEE5] hover:text-[#A67C52]"
                            >
                              All Products
                            </Link>
                            <div className="my-1 h-px bg-[#D8CCBD]/60" />
                            {PRODUCT_CATEGORIES.map((category) => (
                              <Link
                                key={category}
                                href={`/shop?category=${encodeURIComponent(
                                  category
                                )}`}
                                onClick={() => setShopDropdownOpen(false)}
                                className="block rounded-lg px-3 py-1.5 text-xs text-[#514B43] hover:bg-[#F4EEE5] hover:text-[#A67C52]"
                              >
                                {category}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative py-1 text-[13px] font-medium tracking-[0.04em] transition-colors",
                      active
                        ? "text-[#171917] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:bg-[#A67C52]"
                        : "text-[#292925] hover:text-[#A67C52]"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Group: Divider + Action Icons */}
            <div className="flex items-center gap-2 sm:gap-3.5">
              <span
                className="mr-1 h-5 w-px bg-[#D8CCBD]"
                aria-hidden="true"
              />

              {user && canAccessAdminArea(user.role) && (
                <Link
                  href={
                    user.role === "PRODUCT_ADMIN"
                      ? "/admin/products/new"
                      : "/admin"
                  }
                  aria-label="Admin Studio"
                  title="Admin Studio"
                  className="hidden items-center gap-1 rounded-full border border-[#D8CCBD] bg-[#F4EEE5] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#292925] transition-colors hover:border-[#A67C52] hover:text-[#A67C52] md:inline-flex"
                >
                  <Shield className="h-3 w-3" />
                  <span>Admin</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search products"
                className="p-1.5 text-[#292925] transition-colors hover:text-[#A67C52] cursor-pointer"
              >
                <Search className="h-[18px] w-[18px] stroke-[1.6]" />
              </button>

              <Link
                href={user ? "/account" : "/auth/sign-in"}
                aria-label={user ? "My account" : "Sign in"}
                className="p-1.5 text-[#292925] transition-colors hover:text-[#A67C52]"
              >
                <User className="h-[18px] w-[18px] stroke-[1.6]" />
              </Link>

              <Link
                href="/account/favourites"
                aria-label="Saved favourites"
                className="relative p-1.5 text-[#292925] transition-colors hover:text-[#A67C52]"
              >
                <Heart className="h-[18px] w-[18px] stroke-[1.6]" />
                {favouriteCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#A67C52] px-1 text-[10px] font-medium text-white">
                    {favouriteCount}
                  </span>
                )}
              </Link>

              <Link
                href="/cart"
                aria-label="Shopping cart"
                className="relative p-1.5 text-[#292925] transition-colors hover:text-[#A67C52]"
              >
                <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" />
                <span className="absolute -right-1 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#795A3B] px-1 text-[10px] font-medium text-white">
                  {cartCount}
                </span>
              </Link>
            </div>
          </div>

          {/* Floating Search Drawer beneath Pill */}
          {searchOpen && (
            <div className="mt-2 rounded-2xl border border-[#D8CCBD] bg-[#FBF9F5] px-4 py-3 shadow-lg sm:px-6">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-3"
              >
                <Search className="h-4 w-4 shrink-0 text-[#82786D]" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search cushions, throws, ceramic decor, tableware..."
                  className="w-full bg-transparent py-1 text-sm text-[#1D211F] placeholder:text-[#82786D] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#20211F] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#A67C52] cursor-pointer"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1 text-[#82786D] hover:text-[#1D211F] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </header>

      {/* Polished Mobile Menu Drawer (left-aligned, 2/3 screen width, locked background) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-stretch justify-start lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-2/3 min-w-[260px] flex-col justify-between overflow-hidden rounded-r-[22px] border-r border-[#D8CCBD] bg-[#FBF9F5] shadow-2xl">
            <div className="overflow-y-auto px-6 pt-5 pb-4">
              {/* Top Close */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1 text-[#292925] hover:text-[#A67C52] cursor-pointer"
                >
                  <X className="h-5 w-5 stroke-[1.6]" />
                </button>
              </div>

              {/* Centered Brand Lockup */}
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 flex flex-col items-center pb-5"
              >
                <Image
                  src={SOHFAN_MEDIA.navLogo}
                  alt="SOHFAN"
                  width={44}
                  height={44}
                  className="h-11 w-11 object-contain"
                />
                <span className="mt-2 font-serif text-xl font-medium tracking-[0.22em] text-[#171917]">
                  SOHFAN
                </span>
              </Link>

              {/* Vertical Navigation Links */}
              <div className="border-y border-[#D8CCBD] py-4">
                <ul className="space-y-2">
                  {NAV_LINKS.map((link) => {
                    const active =
                      link.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(link.href);

                    if (link.hasDropdown) {
                      return (
                        <li key={link.href}>
                          <div
                            className={cn(
                              "flex items-center justify-between py-2 text-[15px] transition-colors",
                              active
                                ? "border-l-2 border-[#A67C52] pl-3 font-medium text-[#171917]"
                                : "pl-3 text-[#292925]"
                            )}
                          >
                            <Link
                              href={link.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex-1 hover:text-[#A67C52]"
                            >
                              {link.label}
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                setMobileShopExpanded((prev) => !prev)
                              }
                              aria-label="Expand shop categories"
                              aria-expanded={mobileShopExpanded}
                              className="p-1 text-[#514B43] cursor-pointer"
                            >
                              <ChevronDown
                                className={cn(
                                  "h-4 w-4 transition-transform duration-200",
                                  mobileShopExpanded && "rotate-180"
                                )}
                              />
                            </button>
                          </div>

                          {mobileShopExpanded && (
                            <div className="mt-1 ml-5 space-y-1.5 border-l border-[#D8CCBD] pl-3 pb-2">
                              {PRODUCT_CATEGORIES.map((category) => (
                                <Link
                                  key={category}
                                  href={`/shop?category=${encodeURIComponent(
                                    category
                                  )}`}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="block py-1 text-xs text-[#514B43] hover:text-[#A67C52]"
                                >
                                  {category}
                                </Link>
                              ))}
                            </div>
                          )}
                        </li>
                      );
                    }

                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "block py-2 text-[15px] transition-colors hover:text-[#A67C52]",
                            active
                              ? "border-l-2 border-[#A67C52] pl-3 font-medium text-[#171917]"
                              : "pl-3 text-[#292925]"
                          )}
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Account / Admin Status inside Drawer */}
              <div className="mt-5">
                {user ? (
                  <div className="space-y-2 text-xs text-[#514B43]">
                    <p>
                      Signed in as{" "}
                      <span className="font-medium text-[#171917]">
                        {user.firstName || user.email}
                      </span>
                    </p>
                    {canAccessAdminArea(user.role) && (
                      <Link
                        href={
                          user.role === "PRODUCT_ADMIN"
                            ? "/admin/products/new"
                            : "/admin"
                        }
                        onClick={() => setMobileMenuOpen(false)}
                        className="inline-flex items-center gap-1.5 border border-[#D8CCBD] bg-[#F4EEE5] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#171917]"
                      >
                        <Shield className="h-3.5 w-3.5 text-[#A67C52]" />
                        <span>Admin Studio</span>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      href="/auth/sign-in"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-lg bg-[#20211F] py-2.5 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-white"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/auth/sign-up"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-lg border border-[#A67C52] py-2.5 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-[#292925]"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Utility Icon Row inside Drawer (matching reference UI) */}
            <div className="grid grid-cols-4 border-t border-[#D8CCBD] bg-[#FBF9F5] py-3.5 text-center">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
                aria-label="Search products"
                className="flex items-center justify-center text-[#292925] hover:text-[#A67C52] cursor-pointer"
              >
                <Search className="h-[18px] w-[18px] stroke-[1.6]" />
              </button>
              <Link
                href={user ? "/account" : "/auth/sign-in"}
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Account"
                className="flex items-center justify-center text-[#292925] hover:text-[#A67C52]"
              >
                <User className="h-[18px] w-[18px] stroke-[1.6]" />
              </Link>
              <Link
                href="/account/favourites"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Wishlist"
                className="flex items-center justify-center text-[#292925] hover:text-[#A67C52]"
              >
                <Heart className="h-[18px] w-[18px] stroke-[1.6]" />
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Shopping bag"
                className="relative flex items-center justify-center text-[#292925] hover:text-[#A67C52]"
              >
                <span className="relative inline-flex">
                  <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" />
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#795A3B] px-1 text-[10px] font-medium text-white">
                    {cartCount}
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#3A3934] bg-[#20211F] px-2 py-2 text-[#F4EEE5] md:hidden"
      >
        <div className="grid grid-cols-5 text-center">
          <Link
            href="/"
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 text-[10px]",
              pathname === "/" ? "text-[#A67C52]" : "text-[#F4EEE5]"
            )}
          >
            <HomeIcon className="h-4 w-4" />
            <span>Home</span>
          </Link>
          <Link
            href="/shop"
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 text-[10px]",
              pathname.startsWith("/shop") ? "text-[#A67C52]" : "text-[#F4EEE5]"
            )}
          >
            <Store className="h-4 w-4" />
            <span>Shop</span>
          </Link>
          <Link
            href="/account/favourites"
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 text-[10px]",
              pathname.startsWith("/account/favourites")
                ? "text-[#A67C52]"
                : "text-[#F4EEE5]"
            )}
          >
            <Heart className="h-4 w-4" />
            <span>Wishlist</span>
          </Link>
          <Link
            href={user ? "/account" : "/auth/sign-in"}
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 text-[10px]",
              pathname === "/account" ? "text-[#A67C52]" : "text-[#F4EEE5]"
            )}
          >
            <User className="h-4 w-4" />
            <span>Account</span>
          </Link>
          <Link
            href="/cart"
            className={cn(
              "relative flex flex-col items-center gap-0.5 py-1 text-[10px]",
              pathname.startsWith("/cart") ? "text-[#A67C52]" : "text-[#F4EEE5]"
            )}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart ({cartCount})</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
