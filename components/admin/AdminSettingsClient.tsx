"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import type { SiteSettingsDoc } from "@/types";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: SiteSettingsDoc;
}) {
  const [currency, setCurrency] = useState(initialSettings.currency);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    initialSettings.freeShippingThreshold
  );
  const [deliveryFee, setDeliveryFee] = useState(initialSettings.deliveryFee);
  const [minDays, setMinDays] = useState(
    initialSettings.estimatedDeliveryDaysMin
  );
  const [maxDays, setMaxDays] = useState(
    initialSettings.estimatedDeliveryDaysMax
  );
  const [privacy, setPrivacy] = useState(initialSettings.policies.privacy);
  const [terms, setTerms] = useState(initialSettings.policies.terms);
  const [shipping, setShipping] = useState(initialSettings.policies.shipping);
  const [returns, setReturns] = useState(initialSettings.policies.returns);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currency,
          freeShippingThreshold: Number(freeShippingThreshold),
          deliveryFee: Number(deliveryFee),
          estimatedDeliveryDaysMin: Number(minDays),
          estimatedDeliveryDaysMax: Number(maxDays),
          policies: { privacy, terms, shipping, returns },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save settings.");
        return;
      }
      setMsg("Store settings and legal policies saved.");
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
        <h2 className="font-serif text-2xl font-medium text-[#171917]">
          Delivery &amp; Currency Configuration
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#514B43]">
              Currency Code
            </label>
            <input
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value.toUpperCase())}
              className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#514B43]">
              Standard Delivery Fee
            </label>
            <input
              type="number"
              min={0}
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(Number(e.target.value))}
              className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#514B43]">
              Free Shipping Threshold
            </label>
            <input
              type="number"
              min={0}
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
              className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#514B43]">
              Min Delivery Days
            </label>
            <input
              type="number"
              min={1}
              value={minDays}
              onChange={(e) => setMinDays(Number(e.target.value))}
              className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#514B43]">
              Max Delivery Days
            </label>
            <input
              type="number"
              min={1}
              value={maxDays}
              onChange={(e) => setMaxDays(Number(e.target.value))}
              className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6 space-y-5">
        <h2 className="font-serif text-2xl font-medium text-[#171917]">
          Legal &amp; Care Policies
        </h2>

        <div>
          <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#514B43]">
            Privacy Policy
          </label>
          <textarea
            rows={4}
            value={privacy}
            onChange={(e) => setPrivacy(e.target.value)}
            className="w-full border border-[#D8CCBD] bg-white p-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#514B43]">
            Terms &amp; Conditions
          </label>
          <textarea
            rows={4}
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            className="w-full border border-[#D8CCBD] bg-white p-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#514B43]">
            Shipping Policy
          </label>
          <textarea
            rows={4}
            value={shipping}
            onChange={(e) => setShipping(e.target.value)}
            className="w-full border border-[#D8CCBD] bg-white p-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#514B43]">
            Returns Policy
          </label>
          <textarea
            rows={4}
            value={returns}
            onChange={(e) => setReturns(e.target.value)}
            className="w-full border border-[#D8CCBD] bg-white p-3 text-sm"
          />
        </div>
      </div>

      {error && <p className="text-xs font-medium text-red-700">{error}</p>}
      {msg && <p className="text-xs font-medium text-[#2C5E3B]">{msg}</p>}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 bg-[#20211F] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#A67C52] cursor-pointer"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? "Saving..." : "Save Configuration"}</span>
      </button>
    </form>
  );
}
