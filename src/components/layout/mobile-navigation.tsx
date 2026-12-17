"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { isActiveRoute, mobileLinks } from "./navigation";

export function MobileNavigation() {
  const path = usePathname();
  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-[800] grid grid-cols-5 border-t border-line bg-white px-1 pt-1.5 pb-[max(.35rem,env(safe-area-inset-bottom))] md:hidden">
      {mobileLinks.map(({ label, href, icon: Icon }) => {
        const active = isActiveRoute(path, href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("flex min-h-13 flex-col items-center justify-center gap-1 rounded-xl text-center text-[10px] font-semibold text-muted", active && "bg-forest/10 text-deep")}>
            <Icon className="size-[18px]" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
