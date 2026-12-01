import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "bronze" | "ghost";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#20211F] text-white hover:bg-[#A67C52] border border-[#20211F] hover:border-[#A67C52]",
      secondary:
        "bg-transparent text-[#292925] border border-[#A67C52] hover:bg-[#A67C52] hover:text-white",
      bronze:
        "bg-[#A67C52] text-white border border-[#A67C52] hover:bg-[#795A3B] hover:border-[#795A3B]",
      ghost:
        "bg-transparent text-[#1D211F] border border-transparent hover:bg-[#F4EEE5]",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "px-4 py-2 text-xs tracking-[0.12em]",
      md: "px-6 py-3 text-xs tracking-[0.14em]",
      lg: "px-8 py-3.5 text-xs tracking-[0.16em]",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 uppercase font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
