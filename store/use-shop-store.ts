"use client";

import { create } from "zustand";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "error" | "success";
}

interface ShopUiState {
  cartCount: number;
  favouriteIds: string[];
  isHydrated: boolean;
  authPromptReason: string | null;
  toasts: ToastItem[];
  hydrateUserShopState: (payload: {
    cartCount: number;
    favouriteIds: string[];
  }) => void;
  setCartCount: (count: number) => void;
  toggleFavouriteLocal: (productId: string, favourited: boolean) => void;
  openAuthPrompt: (reason: string) => void;
  closeAuthPrompt: () => void;
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
}

export const useShopStore = create<ShopUiState>((set) => ({
  cartCount: 0,
  favouriteIds: [],
  isHydrated: false,
  authPromptReason: null,
  toasts: [],
  hydrateUserShopState: ({ cartCount, favouriteIds }) =>
    set({ cartCount, favouriteIds, isHydrated: true }),
  setCartCount: (cartCount) => set({ cartCount }),
  toggleFavouriteLocal: (productId, favourited) =>
    set((state) => ({
      favouriteIds: favourited
        ? Array.from(new Set([...state.favouriteIds, productId]))
        : state.favouriteIds.filter((id) => id !== productId),
    })),
  openAuthPrompt: (reason) => set({ authPromptReason: reason }),
  closeAuthPrompt: () => set({ authPromptReason: null }),
  pushToast: (toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { ...toast, id }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 4500);
  },
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
