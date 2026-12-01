"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { forgotPasswordSchema } from "@/lib/validation/schemas";
import { AuthShell } from "@/components/auth/AuthShell";
import { SOHFAN_MEDIA } from "@/lib/constants/media";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Enter a valid email.");
      return;
    }

    setLoading(true);
    try {
      await authClient.requestPasswordReset({
        email: parsed.data.email,
        redirectTo: "/auth/reset-password",
      });
      setSent(true);
    } catch {
      setError("Unable to process password reset request.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="PASSWORD RECOVERY"
      title="Forgot Your Password?"
      subtitle="Enter the email registered with your SOHFAN account and we will send a secure link to restore access."
      imageSrc={SOHFAN_MEDIA.contactHero}
      imageAlt="SOHFAN sunlit ceramic vase"
    >
      {sent ? (
        <div className="space-y-5 border border-[#D8CCBD] bg-white p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F4EEE5] text-[#795A3B]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#171917]">
              Reset Link Sent
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#514B43]">
              If an account exists for{" "}
              <strong className="font-medium text-[#171917]">{email}</strong>,
              we have delivered a secure password reset link to your inbox.
            </p>
          </div>
          <Link
            href="/auth/sign-in"
            className="inline-flex w-full items-center justify-center gap-2 bg-[#4B3D30] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#20211F]"
          >
            <span>Return to Sign In</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Account Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#82786D]" />
              <input
                id="forgot-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-[#D8CCBD] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:py-3"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="border border-red-200 bg-red-50/80 px-3.5 py-2 text-xs font-medium text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 bg-[#4B3D30] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#20211F] disabled:opacity-60 cursor-pointer"
          >
            <span>{loading ? "Sending Link..." : "Send Reset Link"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <div className="pt-2 text-center">
            <Link
              href="/auth/sign-in"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#514B43] transition-colors hover:text-[#795A3B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
