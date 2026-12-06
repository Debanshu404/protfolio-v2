import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[#38BDF8] text-[#181820] font-semibold shadow-md shadow-[#38BDF8]/20 hover:bg-[#0284C7] hover:text-white hover:shadow-lg hover:shadow-[#38BDF8]/30",
        dark:
          "bg-[#212129] text-white font-medium hover:bg-[#323949] shadow-sm",
        outline:
          "border border-white/10 bg-[#212129]/60 text-zinc-200 hover:bg-[#323949]/70 hover:border-white/20",
        outlineDark:
          "border border-white/20 bg-white/5 text-white hover:bg-white/10 hover:border-white/40",
        ghost:
          "text-zinc-300 hover:text-white hover:bg-white/5",
        ghostDark:
          "text-zinc-300 hover:text-white hover:bg-white/10",
        link:
          "text-[#38BDF8] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-3.5 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  );
});
Button.displayName = "Button";

export { Button, buttonVariants };
