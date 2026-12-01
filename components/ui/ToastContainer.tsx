"use client";

import { X, CheckCircle2, AlertCircle } from "lucide-react";
import { useShopStore } from "@/store/use-shop-store";

export function ToastContainer() {
  const { toasts, dismissToast } = useShopStore();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 md:bottom-6"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-start gap-3 border border-[#D8CCBD] bg-[#FBF9F5] p-4 shadow-sm"
        >
          {toast.variant === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A67C52]" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[#1D211F]">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-xs text-[#514B43]">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#82786D] hover:text-[#1D211F] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
