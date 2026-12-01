"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { acceptInviteSchema } from "@/lib/validation/schemas";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";

function AcceptInviteForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = acceptInviteSchema.safeParse({
      token,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Invalid input.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to accept invitation.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error while activating your account.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <p className="mt-4 text-sm text-red-700">
        Invitation token is missing or invalid.
      </p>
    );
  }

  if (done) {
    return (
      <div className="mt-6 space-y-4">
        <CheckCircle2 className="h-8 w-8 text-[#A67C52]" />
        <p className="text-sm text-[#514B43]">
          Your SOHFAN Admin account is ready. Please sign in to access your
          permitted workspace.
        </p>
        <Link
          href="/auth/sign-in"
          className="inline-block bg-[#20211F] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <div>
        <label
          htmlFor="invite-password"
          className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
        >
          Create Secure Password
        </label>
        <input
          id="invite-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-[#D8CCBD] bg-white px-4 py-3 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
        />
        <PasswordStrengthMeter password={password} />
      </div>

      <div>
        <label
          htmlFor="invite-confirm"
          className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
        >
          Confirm Password
        </label>
        <input
          id="invite-confirm"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full border border-[#D8CCBD] bg-white px-4 py-3 text-sm text-[#1D211F] focus:border-[#A67C52] focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 bg-[#20211F] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#A67C52] disabled:opacity-60 cursor-pointer"
      >
        <span>{loading ? "Activating..." : "Activate Admin Access"}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-20">
      <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-8 sm:p-10">
        <p className="eyebrow-label">STUDIO INVITATION</p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#171917]">
          Set Your Password
        </h1>
        <Suspense fallback={<p className="mt-4 text-sm text-[#82786D]">Loading...</p>}>
          <AcceptInviteForm />
        </Suspense>
      </div>
    </div>
  );
}
