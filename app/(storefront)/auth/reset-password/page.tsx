"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { resetPasswordSchema } from "@/lib/validation/schemas";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import { AuthShell } from "@/components/auth/AuthShell";
import { SOHFAN_MEDIA } from "@/lib/constants/media";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = resetPasswordSchema.safeParse({
      token,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Invalid reset submission.");
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.resetPassword({
        newPassword: parsed.data.password,
        token: parsed.data.token,
      });
      if (res.error) {
        setError(
          res.error.message || "Reset link is invalid or has expired."
        );
        return;
      }
      setDone(true);
    } catch {
      setError("Unable to reset password right now.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="space-y-4 border border-[#D8CCBD] bg-white p-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-700">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm leading-relaxed text-[#514B43]">
          This password reset link is missing a valid token or has already
          expired. Request a fresh link below.
        </p>
        <Link
          href="/auth/forgot-password"
          className="inline-flex w-full items-center justify-center gap-2 bg-[#4B3D30] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#20211F]"
        >
          <span>Request a New Link</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-5 border border-[#D8CCBD] bg-white p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F4EEE5] text-[#795A3B]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#171917]">
            Password Updated
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#514B43]">
            Your password has been updated securely. You may now sign in to your
            SOHFAN account with your new password.
          </p>
        </div>
        <Link
          href="/auth/sign-in"
          className="inline-flex w-full items-center justify-center gap-2 bg-[#4B3D30] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#20211F]"
        >
          <span>Continue to Sign In</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="reset-password"
          className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
        >
          New Password
        </label>
        <div className="relative">
          <input
            id="reset-password"
            type={showPassword ? "text" : "password"}
            required
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-[#D8CCBD] bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:py-3 sm:pl-4"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#82786D] hover:text-[#171917] cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        <PasswordStrengthMeter password={password} />
      </div>

      <div>
        <label
          htmlFor="reset-confirm"
          className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
        >
          Confirm New Password
        </label>
        <div className="relative">
          <input
            id="reset-confirm"
            type={showConfirm ? "text" : "password"}
            required
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full border border-[#D8CCBD] bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:py-3 sm:pl-4"
          />
          <button
            type="button"
            onClick={() => setShowConfirm((prev) => !prev)}
            aria-label={
              showConfirm ? "Hide confirm password" : "Show confirm password"
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#82786D] hover:text-[#171917] cursor-pointer"
          >
            {showConfirm ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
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
        <span>{loading ? "Updating..." : "Update Password"}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      eyebrow="ACCOUNT SECURITY"
      title="Set New Password"
      subtitle="Choose a strong new password to safeguard your SOHFAN account and order history."
      imageSrc={SOHFAN_MEDIA.contactEditorial}
      imageAlt="SOHFAN studio interior"
    >
      <Suspense
        fallback={
          <p className="text-sm text-[#82786D]">Validating reset link...</p>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
