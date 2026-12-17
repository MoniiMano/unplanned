import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "light" | "ghost";

export function buttonStyles(variant: Variant = "primary", className?: string) {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50",
    {
      primary: "bg-accent text-[#211815] hover:bg-[#cc6a4b]",
      outline: "border border-line bg-surface text-ink hover:border-forest/50 hover:bg-forest/5",
      light: "bg-white text-deep hover:bg-canvas",
      ghost: "text-deep hover:bg-forest/10",
    }[variant],
    className,
  );
}

export function Button({ variant, className, type = "button", ...props }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type={type} className={buttonStyles(variant, className)} {...props} />;
}

export function ButtonLink({ variant, className, ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonStyles(variant, className)} {...props} />;
}
