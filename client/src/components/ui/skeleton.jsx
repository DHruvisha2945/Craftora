import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-sm bg-[#EFE5D3]",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
