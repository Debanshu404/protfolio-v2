import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-mono font-medium transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default:
          "border border-black/10 bg-black/[0.03] text-zinc-700",
        orange:
          "border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-[#38BDF8]",
        teal:
          "border border-[#4c5265]/40 bg-[#323949]/30 text-zinc-300",
        dark:
          "border border-white/10 bg-white/10 text-zinc-200",
        learning:
          "border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8] tracking-wide",
        outline:
          "border border-black/15 text-zinc-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
