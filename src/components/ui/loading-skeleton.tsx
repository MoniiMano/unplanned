import { cn } from "@/lib/utils";

export function LoadingSkeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("rounded-2xl bg-line motion-safe:animate-pulse", className)} />;
}
