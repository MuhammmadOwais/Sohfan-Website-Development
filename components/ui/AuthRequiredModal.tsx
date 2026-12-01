"use client";

import Link from "next/link";
import { X, Lock } from "lucide-react";
import { useShopStore } from "@/store/use-shop-store";
import { useEffect } from "react";

export function AuthRequiredModal() {
  const { authPromptReason, closeAuthPrompt } = useShopStore();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeAuthPrompt();
    }
    if (authPromptReason) {
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }
  }, [authPromptReason, closeAuthPrompt]);

  if (!authPromptReason) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-required-title"
    >
      <div className="relative w-full max-w-md border border-[#D8CCBD] bg-[#FBF9F5] p-8 shadow-sm">
        <button
          type="button"
          onClick={closeAuthPrompt}
          aria-label="Close dialog"
          className="absolute right-4 top-4 p-1.5 text-[#82786D] hover:text-[#1D211F] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex h-10 w-10 items-center justify-center border border-[#D8CCBD] bg-[#F4EEE5] text-[#A67C52]">
          <Lock className="h-4 w-4" />
        </div>

        <p className="eyebrow-label mb-1">SOHFAN ACCOUNT</p>
        <h2
          id="auth-required-title"
          className="font-serif text-2xl font-medium text-[#171917]"
        >
          Sign In to Continue
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#514B43]">
          {authPromptReason}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/auth/sign-in"
            onClick={closeAuthPrompt}
            className="flex-1 bg-[#20211F] px-5 py-3 text-center text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#A67C52]"
          >
            Sign In
          </Link>
          <Link
            href="/auth/sign-up"
            onClick={closeAuthPrompt}
            className="flex-1 border border-[#A67C52] px-5 py-3 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#1D211F] transition-colors hover:bg-[#A67C52] hover:text-white"
          >
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
