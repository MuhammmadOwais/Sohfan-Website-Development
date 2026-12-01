"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface DetailItem {
  id: string;
  title: string;
  content: string;
}

export function ProductDetailsAccordion({ items }: { items: DetailItem[] }) {
  const [openId, setOpenId] = useState<string>(items[0]?.id || "");

  return (
    <div className="divide-y divide-[#D8CCBD] border-y border-[#D8CCBD]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? "" : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-3.5 text-left transition-colors hover:text-[#795A3B] cursor-pointer sm:py-4"
            >
              <span className="font-serif text-lg font-medium text-[#171917] sm:text-xl">
                {item.title}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-[#82786D] transition-transform duration-200",
                  isOpen && "rotate-180 text-[#795A3B]"
                )}
              />
            </button>
            {isOpen && (
              <div className="pb-4 text-xs leading-relaxed text-[#514B43] whitespace-pre-line sm:pb-5 sm:text-sm">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
