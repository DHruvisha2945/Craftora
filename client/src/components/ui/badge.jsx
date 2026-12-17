import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-sm border px-2.5 py-0.5 font-montserrat text-[10px] font-semibold uppercase tracking-[0.09em] transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#B85A3A] text-[#F7F1E5]",
        secondary: "border-[#1E3557]/15 bg-[#EFE5D3] text-[#1E3557]",
        indigo: "border-transparent bg-[#1E3557] text-[#F7F1E5]",
        brass: "border-[#C59B27]/40 bg-[#C59B27]/15 text-[#1E3557]",
        outline: "border-[#1E3557]/25 bg-transparent text-[#1E3557]",
        destructive: "border-transparent bg-[#964428] text-[#F7F1E5]"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
