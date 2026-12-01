"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MailCheck, RefreshCw } from "lucide-react";
import { authClient } from "@/lib/auth/client";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const sent = searchParams.get("sent") === "1";
  const errorParam = searchParams.get("error");
  const { data: session } = authClient.useSession();
  const [resending, setResending] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function handleResend() {
    if (!session?.user?.email) return;
    setResending(true);
    setStatusMsg("");
    try {
      await authClient.sendVerificationEmail({
        email: session.user.email,
        callbackURL: "/account",
      });
      setStatusMsg("A fresh verification email has been sent.");
    } catch {
      setStatusMsg("Unable to resend right now. Please try shortly.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-8 sm:p-10 text-center">
      <MailCheck className="mx-auto h-9 w-9 text-[#A67C52]" />
      <p className="eyebrow-label mt-4">EMAIL VERIFICATION</p>
      <h1 className="mt-2 font-serif text-3xl font-medium text-[#171917]">
        {errorParam
          ? "Verification Link Expired"
          : session?.user?.emailVerified
          ? "Email Verified"
          : sent
          ? "Check Your Inbox"
          : "Verify Your Email"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#514B43]">
        {errorParam
          ? "This verification link is invalid or has expired. Request a new verification email below."
          : session?.user?.emailVerified
          ? "Your email address has been confirmed. Full SOHFAN account privileges are active."
          : "We sent a confirmation link to your email address. Please select the link inside the email to verify your account."}
      </p>

      {statusMsg && (
        <p className="mt-4 text-xs font-medium text-[#795A3B]">{statusMsg}</p>
      )}

      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {session?.user && !session.user.emailVerified && (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="inline-flex items-center gap-2 border border-[#A67C52] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1D211F] hover:bg-[#A67C52] hover:text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{resending ? "Sending..." : "Resend Verification Email"}</span>
          </button>
        )}
        <Link
          href="/account"
          className="inline-block bg-[#20211F] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#A67C52]"
        >
          Go to Account
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:py-20">
      <Suspense fallback={<p className="text-center text-sm text-[#82786D]">Loading...</p>}>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
