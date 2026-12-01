"use client";

import { Check, Circle } from "lucide-react";
import { evaluatePasswordStrength } from "@/lib/validation/schemas";
import { cn } from "@/lib/utils";

export function PasswordStrengthMeter({ password }: { password: string }) {
  const { score, label, checks } = evaluatePasswordStrength(password);

  if (!password) return null;

  const barColors: Record<number, string> = {
    0: "bg-[#D8CCBD]",
    1: "bg-red-700",
    2: "bg-[#A67C52]",
    3: "bg-[#2C5E3B]",
  };

  return (
    <div className="mt-2 space-y-2 border border-[#D8CCBD] bg-[#F4EEE5]/60 p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#514B43]">Password strength</span>
        <span
          className={cn(
            "font-medium uppercase tracking-[0.12em]",
            score === 1 && "text-red-700",
            score === 2 && "text-[#795A3B]",
            score === 3 && "text-[#2C5E3B]"
          )}
        >
          {label}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {[1, 2, 3].map((step) => (
          <div
            key={step}
            className={cn(
              "h-1.5 transition-colors",
              score >= step ? barColors[score] : "bg-[#D8CCBD]"
            )}
          />
        ))}
      </div>

      <ul className="space-y-1 pt-1 text-[11px] text-[#514B43]">
        <li className="flex items-center gap-1.5">
          {checks.minLength ? (
            <Check className="h-3 w-3 text-[#2C5E3B]" />
          ) : (
            <Circle className="h-3 w-3 text-[#82786D]" />
          )}
          <span>At least 8 characters</span>
        </li>
        <li className="flex items-center gap-1.5">
          {checks.hasNumber ? (
            <Check className="h-3 w-3 text-[#2C5E3B]" />
          ) : (
            <Circle className="h-3 w-3 text-[#82786D]" />
          )}
          <span>At least one number</span>
        </li>
        <li className="flex items-center gap-1.5">
          {checks.hasSpecial ? (
            <Check className="h-3 w-3 text-[#2C5E3B]" />
          ) : (
            <Circle className="h-3 w-3 text-[#82786D]" />
          )}
          <span>At least one special character (!@#$...)</span>
        </li>
      </ul>
    </div>
  );
}
