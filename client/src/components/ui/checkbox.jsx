import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const Checkbox = React.forwardRef(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-4 w-4 shrink-0 rounded-xs border border-[#1E3557]/35 bg-[#F7F1E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B85A3A] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-[#B85A3A] data-[state=checked]:bg-[#B85A3A] data-[state=checked]:text-[#F7F1E5]",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
      <Check className="h-3.5 w-3.5" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
