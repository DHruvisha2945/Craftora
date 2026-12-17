import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[96px] w-full rounded-sm border border-[#1E3557]/20 bg-[#F7F1E5] px-3.5 py-2.5 text-sm text-[#1E3557] placeholder:text-[#1E3557]/45 transition-colors focus-visible:outline-none focus-visible:border-[#B85A3A] focus-visible:ring-1 focus-visible:ring-[#B85A3A] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
