"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useShopStore } from "@/store/use-shop-store";

export function NewsletterForm({
  source = "footer",
  variant = "dark",
}: {
  source?: "footer" | "home";
  variant?: "dark" | "dark-muted" | "light";
}) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const pushToast = useShopStore((s) => s.pushToast);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe right now.");
        return;
      }
      setStatus("success");
      setMessage(
        data.alreadySubscribed
          ? "You are already subscribed to SOHFAN updates."
          : "Thank you for joining the SOHFAN journal."
      );
      setEmail("");
      pushToast({
        title: "Newsletter Subscription",
        description: data.alreadySubscribed
          ? "Already subscribed."
          : "Welcome to SOHFAN updates.",
        variant: "success",
      });
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  const isDark = variant === "dark" || variant === "dark-muted";
  const inputClasses =
    variant === "dark-muted"
      ? "min-w-0 flex-1 border border-[#45433D] bg-[#262522] px-4 py-2.5 text-sm text-[#F4EEE5] placeholder:text-[#A9A196] focus:border-[#A67C52] focus:outline-none"
      : variant === "dark"
        ? "min-w-0 flex-1 border border-[#403E38] bg-[#FBF9F5] px-4 py-2.5 text-sm text-[#1D211F] placeholder:text-[#82786D] focus:border-[#A67C52] focus:outline-none"
        : "min-w-0 flex-1 border border-[#D8CCBD] bg-[#FBF9F5] px-4 py-3 text-sm text-[#1D211F] placeholder:text-[#82786D] focus:border-[#A67C52] focus:outline-none";

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex w-full max-w-md items-stretch">
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <label htmlFor={`newsletter-${source}-${variant}`} className="sr-only">
          Email address
        </label>
        <input
          id={`newsletter-${source}-${variant}`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className={inputClasses}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          aria-label="Subscribe to newsletter"
          className={
            isDark
              ? "inline-flex items-center justify-center bg-[#A67C52] px-4 text-white transition-colors hover:bg-[#795A3B] disabled:opacity-60 cursor-pointer"
              : "inline-flex items-center gap-2 bg-[#20211F] px-6 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#A67C52] disabled:opacity-60 cursor-pointer"
          }
        >
          {isDark ? (
            status === "success" ? (
              <Check className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )
          ) : (
            <>
              <span>{status === "loading" ? "Sending..." : "Subscribe"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </form>
      {message && (
        <p
          className={`mt-2 text-xs ${status === "error"
            ? "text-red-400"
            : isDark
              ? "text-[#D7C1A5]"
              : "text-[#795A3B]"
            }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
