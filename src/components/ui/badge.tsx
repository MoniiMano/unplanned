import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-[#eef0e7] px-2.5 py-1 text-[11px] font-bold text-deep", className)} {...props} />;
}
