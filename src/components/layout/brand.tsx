import { Compass } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="Unplanned home" className={cn("inline-flex w-fit shrink-0 items-center gap-2 font-heading text-[1.4rem] leading-none font-extrabold tracking-[-.075em]", className)}>
      <span className="grid size-8 rotate-[-8deg] place-items-center rounded-[10px] bg-accent text-deep"><Compass className="size-[21px]" strokeWidth={2.2} aria-hidden="true" /></span>
      <span>unplanned<span className="text-accent">.</span></span>
    </Link>
  );
}
