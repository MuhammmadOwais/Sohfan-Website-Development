"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SOHFAN_FAQS } from "@/lib/constants/faq";
import { cn } from "@/lib/utils";

export function HomeFaqSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section
      aria-labelledby="sohfan-faq-heading"
      className="border-t border-[#D8CCBD] bg-[#FBF9F5]"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="eyebrow-label">STUDIO GUIDE</p>
            <h2
              id="sohfan-faq-heading"
              className="mt-1.5 font-serif text-3xl font-medium leading-[1.15] text-[#171917] sm:text-4xl"
            >
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#514B43]">
              Clear answers about SOHFAN materials, nationwide US dispatch from
              Chesterfield, MO, Cash on Delivery orders, and 14-day returns.
            </p>
          </div>

          <div className="divide-y divide-[#D8CCBD] border-y border-[#D8CCBD] lg:col-span-8">
            {SOHFAN_FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-[#795A3B] cursor-pointer sm:py-5"
                  >
                    <span className="font-serif text-lg font-medium text-[#171917] sm:text-xl">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#82786D] transition-transform duration-200",
                        isOpen && "rotate-180 text-[#795A3B]"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm leading-relaxed text-[#514B43] sm:pb-5">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
