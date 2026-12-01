"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useShopStore } from "@/store/use-shop-store";
import { AuthRequiredModal } from "@/components/ui/AuthRequiredModal";
import { ToastContainer } from "@/components/ui/ToastContainer";

export function SohfanProviders({
  children,
  initialCartCount,
  initialFavouriteIds,
}: {
  children: React.ReactNode;
  initialCartCount: number;
  initialFavouriteIds: string[];
}) {
  const pathname = usePathname();
  const hydrateUserShopState = useShopStore((s) => s.hydrateUserShopState);

  useEffect(() => {
    hydrateUserShopState({
      cartCount: initialCartCount,
      favouriteIds: initialFavouriteIds,
    });
  }, [initialCartCount, initialFavouriteIds, hydrateUserShopState]);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "PAGE_VIEW",
        path: pathname,
      }),
    }).catch(() => undefined);
  }, [pathname]);

  return (
    <>
      {children}
      <AuthRequiredModal />
      <ToastContainer />
    </>
  );
}
