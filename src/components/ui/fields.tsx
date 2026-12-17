import { ChevronDown, Search } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const fieldClass = "min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function SearchInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <span className="relative block">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      <Input type="search" className={cn("pl-9", className)} {...props} />
    </span>
  );
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select className={cn(fieldClass, "appearance-none pr-8", className)} {...props}>{children}</select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
    </span>
  );
}
