import * as React from "react";
import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-xs font-semibold uppercase tracking-[0.1em] transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B85A3A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F1E5]",
  {
    variants: {
      variant: {
        default:
          "bg-[#B85A3A] text-[#F7F1E5] hover:bg-[#964428] border border-[#B85A3A] hover:border-[#964428]",
        secondary:
          "bg-[#EFE5D3] text-[#1E3557] hover:bg-[#1E3557] hover:text-[#F7F1E5] border border-[#1E3557]/20",
        outline:
          "border border-[#1E3557]/30 bg-transparent text-[#1E3557] hover:bg-[#1E3557] hover:text-[#F7F1E5]",
        brass:
          "bg-[#C59B27] text-[#1E3557] hover:bg-[#B85A3A] hover:text-[#F7F1E5] border border-[#C59B27]",
        ghost:
          "bg-transparent text-[#1E3557] hover:bg-[#EFE5D3]",
        destructive:
          "bg-[#964428] text-[#F7F1E5] hover:bg-[#1E3557] border border-[#964428]",
        link:
          "text-[#B85A3A] underline-offset-4 hover:underline hover:text-[#964428] p-0 h-auto"
      },
      size: {
        default: "h-10 px-5 py-2.5",
        sm: "h-8 px-3.5 text-[11px]",
        lg: "h-12 px-7 text-xs",
        icon: "h-9 w-9 p-0"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
