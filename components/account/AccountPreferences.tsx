"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, Mail, LogOut, CheckCircle2 } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { useShopStore } from "@/store/use-shop-store";
import {
  isFirebaseWebConfigured,
  requestFcmWebPushToken,
} from "@/lib/notifications/fcm-client";

export function AccountPreferences({
  email,
  emailVerified,
  initialNewsletter,
  initialPushActive,
}: {
  email: string;
  emailVerified: boolean;
  initialNewsletter: boolean;
  initialPushActive: boolean;
}) {
  const router = useRouter();
  const pushToast = useShopStore((s) => s.pushToast);

  const [newsletter, setNewsletter] = useState(initialNewsletter);
  const [pushActive, setPushActive] = useState(initialPushActive);
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);

  async function toggleNewsletter() {
    setBusy(true);
    try {
      const next = !newsletter;
      const res = await fetch("/api/account/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newsletterSubscribed: next }),
      });
      if (res.ok) {
        setNewsletter(next);
        pushToast({
          title: next
            ? "Subscribed to SOHFAN Newsletter"
            : "Unsubscribed from Newsletter",
          variant: "success",
        });
      }
    } finally {
      setBusy(false);
    }
  }

  async function togglePushNotifications() {
    setBusy(true);
    try {
      if (pushActive) {
        const res = await fetch("/api/push/register", { method: "DELETE" });
        if (res.ok) {
          setPushActive(false);
          pushToast({
            title: "Push notifications disabled",
            variant: "success",
          });
        }
        return;
      }

      const token = await requestFcmWebPushToken();
      const res = await fetch("/api/push/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          platform: "web",
          browser: navigator.userAgent.slice(0, 60),
        }),
      });
      if (!res.ok) {
        throw new Error("Could not register device token.");
      }
      setPushActive(true);
      pushToast({
        title: "Push notifications enabled",
        description: "You will be notified when new pieces arrive.",
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Notifications unavailable",
        description:
          err instanceof Error
            ? err.message
            : "Could not enable web push notifications.",
        variant: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  async function resendVerification() {
    setVerifying(true);
    try {
      await authClient.sendVerificationEmail({
        email,
        callbackURL: "/account",
      });
      pushToast({
        title: "Verification email sent",
        description: "Check your inbox to confirm your email.",
        variant: "success",
      });
    } finally {
      setVerifying(false);
    }
  }

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Verification Status */}
      {!emailVerified && (
        <div className="flex flex-col justify-between gap-4 border border-[#A67C52] bg-[#FBF9F5] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#795A3B]">
              Email Verification Pending
            </p>
            <p className="mt-1 text-xs text-[#514B43]">
              Verify your email address to complete account setup.
            </p>
          </div>
          <button
            type="button"
            disabled={verifying}
            onClick={resendVerification}
            className="bg-[#20211F] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#A67C52] cursor-pointer"
          >
            {verifying ? "Sending..." : "Resend Verification"}
          </button>
        </div>
      )}

      {/* Newsletter Preference */}
      <div className="flex items-center justify-between gap-4 border border-[#D8CCBD] bg-[#FBF9F5] p-5">
        <div className="flex items-start gap-3">
          <Mail className="mt-0.5 h-4 w-4 text-[#A67C52]" />
          <div>
            <p className="text-sm font-medium text-[#171917]">
              SOHFAN Newsletter
            </p>
            <p className="text-xs text-[#514B43]">
              Receive editorial product launch notes by email.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={toggleNewsletter}
          className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
            newsletter
              ? "bg-[#A67C52] text-white"
              : "border border-[#D8CCBD] bg-white text-[#1D211F] hover:border-[#A67C52]"
          }`}
        >
          {newsletter ? "Subscribed" : "Subscribe"}
        </button>
      </div>

      {/* Push Notifications */}
      <div className="flex items-center justify-between gap-4 border border-[#D8CCBD] bg-[#FBF9F5] p-5">
        <div className="flex items-start gap-3">
          <Bell className="mt-0.5 h-4 w-4 text-[#A67C52]" />
          <div>
            <p className="text-sm font-medium text-[#171917]">
              Web Push Notifications
            </p>
            <p className="text-xs text-[#514B43]">
              {isFirebaseWebConfigured()
                ? "Instant browser alerts when new SOHFAN arrivals publish."
                : "Requires Firebase FCM environment configuration over HTTPS."}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={togglePushNotifications}
          className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
            pushActive
              ? "bg-[#20211F] text-white"
              : "border border-[#D8CCBD] bg-white text-[#1D211F] hover:border-[#A67C52]"
          }`}
        >
          {pushActive ? "Disable Alerts" : "Enable Alerts"}
        </button>
      </div>

      {/* Sign Out */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 border border-[#D8CCBD] bg-[#FBF9F5] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1D211F] transition-colors hover:border-red-700 hover:text-red-700 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

void CheckCircle2;
