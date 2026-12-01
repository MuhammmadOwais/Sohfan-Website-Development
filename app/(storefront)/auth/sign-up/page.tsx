"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { signUpSchema } from "@/lib/validation/schemas";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import { AuthShell } from "@/components/auth/AuthShell";
import { SOHFAN_MEDIA } from "@/lib/constants/media";

export default function SignUpPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const parsed = signUpSchema.safeParse({
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      newsletterSubscribed,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your details.");
      return;
    }

    setLoading(true);
    try {
      const signUpPayload = {
        email: parsed.data.email,
        password: parsed.data.password,
        name: `${parsed.data.firstName} ${parsed.data.lastName}`.trim(),
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        newsletterSubscribed: parsed.data.newsletterSubscribed,
      };

      const res = await authClient.signUp.email(
        signUpPayload as Parameters<typeof authClient.signUp.email>[0]
      );

      if (res.error) {
        setError(res.error.message || "Unable to create account.");
        return;
      }

      router.push("/auth/verify-email?sent=1");
      router.refresh();
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignUp() {
    setError("");
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/account",
      });
    } catch {
      setError("Google sign-up is currently unavailable.");
    }
  }

  return (
    <AuthShell
      eyebrow="JOIN SOHFAN"
      title="Create Your Account"
      subtitle="Save your favourite pieces, track Cash on Delivery orders, and receive curated home notes."
      imageSrc={SOHFAN_MEDIA.aboutStory}
      imageAlt="SOHFAN woven throw with signature label"
      maxWidth="lg"
    >
      <button
        type="button"
        onClick={handleGoogleSignUp}
        className="flex w-full items-center justify-center gap-2.5 border border-[#D8CCBD] bg-white px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#1D211F] transition-colors hover:border-[#795A3B] hover:bg-[#F4EEE5]/50 cursor-pointer"
      >
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-[#82786D]">
        <div className="h-px flex-1 bg-[#D8CCBD]" />
        <span>OR SIGN UP WITH EMAIL</span>
        <div className="h-px flex-1 bg-[#D8CCBD]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
          <div>
            <label
              htmlFor="signup-first"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              First Name
            </label>
            <input
              id="signup-first"
              type="text"
              required
              placeholder="First name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:px-4 sm:py-3"
            />
          </div>
          <div>
            <label
              htmlFor="signup-last"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
            >
              Last Name
            </label>
            <input
              id="signup-last"
              type="text"
              required
              placeholder="Last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:px-4 sm:py-3"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
          >
            Email Address
          </label>
          <input
            id="signup-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#A39A8F] focus:border-[#795A3B] focus:outline-none sm:px-4 sm:py-3"
          />
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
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
            htmlFor="signup-confirm"
            className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#514B43]"
          >
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="signup-confirm"
              type={showConfirm ? "text" : "password"}
              required
              autoComplete="new-password"
              placeholder="Re-enter password"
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

        <label className="flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#514B43] cursor-pointer">
          <input
            type="checkbox"
            checked={newsletterSubscribed}
            onChange={(e) => setNewsletterSubscribed(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#4B3D30]"
          />
          <span>
            Subscribe me to SOHFAN studio notes and new collection arrivals
          </span>
        </label>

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
          <span>{loading ? "Creating Account..." : "Create Account"}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <p className="mt-6 border-t border-[#D8CCBD]/70 pt-5 text-center text-xs text-[#514B43]">
        Already have an account?{" "}
        <Link
          href="/auth/sign-in"
          className="font-medium text-[#795A3B] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
