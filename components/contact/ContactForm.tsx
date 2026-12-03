"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown } from "lucide-react";

const INQUIRY_TYPES = [
  "Product Inquiry",
  "Order Support",
  "Wholesale & Trade",
  "General Question",
] as const;

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState<string>("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          inquiryType: inquiryType || "General Question",
          message,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Please verify your message and try again.");
        return;
      }
      setStatus("success");
      setName("");
      setEmail("");
      setInquiryType("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please try again shortly.");
    }
  }

  if (status === "success") {
    return (
      <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-8">
        <CheckCircle2 className="h-8 w-8 text-[#A67C52]" />
        <h3 className="mt-4 font-serif text-2xl font-medium text-[#171917]">
          Message Received
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#514B43]">
          Thank you for reaching out to SOHFAN. Our concierge team will respond
          to your inquiry within 24 business hours.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 border border-[#A67C52] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1D211F] hover:bg-[#A67C52] hover:text-white cursor-pointer"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-3.5">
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
      <div>
        <label htmlFor="contact-name" className="sr-only">
          Full Name
        </label>
        <input
          id="contact-name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full Name *"
          className="w-full border border-[#D8CCBD] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#1D211F] transition-colors placeholder:text-[#82786D] focus:border-[#795A3B] focus:bg-white focus:outline-none sm:px-4 sm:py-3"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="sr-only">
          Email Address
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address *"
          className="w-full border border-[#D8CCBD] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#1D211F] transition-colors placeholder:text-[#82786D] focus:border-[#795A3B] focus:bg-white focus:outline-none sm:px-4 sm:py-3"
        />
      </div>

      <div className="relative">
        <label htmlFor="contact-inquiry" className="sr-only">
          Select Inquiry Type
        </label>
        <select
          id="contact-inquiry"
          required
          value={inquiryType}
          onChange={(e) => setInquiryType(e.target.value)}
          className={`w-full appearance-none border border-[#D8CCBD] bg-[#FBF9F5] px-3.5 py-2.5 pr-10 text-sm transition-colors focus:border-[#795A3B] focus:bg-white focus:outline-none sm:px-4 sm:py-3 ${
            inquiryType ? "text-[#1D211F]" : "text-[#82786D]"
          }`}
        >
          <option value="" disabled>
            Select Inquiry Type
          </option>
          {INQUIRY_TYPES.map((type) => (
            <option key={type} value={type} className="text-[#1D211F]">
              {type}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#82786D]"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="sr-only">
          Your Message
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          minLength={10}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Your Message *"
          className="w-full resize-y border border-[#D8CCBD] bg-[#FBF9F5] px-3.5 py-2.5 text-sm leading-relaxed text-[#1D211F] transition-colors placeholder:text-[#82786D] focus:border-[#795A3B] focus:bg-white focus:outline-none sm:px-4 sm:py-3"
        />
      </div>

      {status === "error" && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-1 inline-flex w-full items-center justify-center gap-2.5 bg-[#795A3B] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#20211F] disabled:opacity-60 cursor-pointer sm:py-3.5"
      >
        <span>{status === "loading" ? "Sending..." : "Send Message"}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
