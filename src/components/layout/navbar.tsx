"use client";

import { Bookmark, BriefcaseBusiness, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { exploreLinks, isActiveRoute } from "./navigation";

export function Navbar() {
  const path = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === path;
  return (
    <header className="relative z-[900] border-b border-line/75 bg-canvas">
      <a href="#main" className="sr-only z-50 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-lg focus:bg-white focus:p-3">Skip to content</a>
      <div className="mx-auto flex h-[68px] max-w-[1376px] items-center justify-between gap-5 px-5 sm:px-8 lg:h-[74px] lg:px-12">
        <Brand />
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex lg:gap-3">
          {exploreLinks.map(({ label, href }) => {
            const active = isActiveRoute(path, href);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("rounded-full px-3 py-2 text-sm font-semibold text-[#53554e] transition-colors hover:bg-forest/10 hover:text-deep", active && "bg-forest/10 text-deep")}>{label}</Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/saved" aria-label="Saved places" aria-current={path === "/saved" ? "page" : undefined} className={cn("hidden size-10 place-items-center rounded-full hover:bg-forest/10 sm:grid", path === "/saved" && "bg-forest/10")}><Bookmark className="size-[18px]" aria-hidden="true" /></Link>
          <Link href="/trips" aria-current={isActiveRoute(path, "/trips") ? "page" : undefined} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-3.5 text-xs font-bold hover:border-forest/50 sm:text-sm"><BriefcaseBusiness className="size-4 text-forest" aria-hidden="true" /> My trips</Link>
          <button type="button" aria-expanded={menuOpen} aria-controls="header-menu" aria-label={menuOpen ? "Close menu" : "Open menu"} className="grid size-10 place-items-center rounded-full border border-line md:hidden" onClick={() => setMenuPath(menuOpen ? null : path)}>
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <nav id="header-menu" aria-label="More navigation" hidden={!menuOpen} className="absolute inset-x-0 top-full border-b border-line bg-canvas px-5 py-3 shadow-sm md:hidden" onKeyDown={(event) => { if (event.key === "Escape") setMenuPath(null); }}>
        {[...exploreLinks, { label: "Saved places", href: "/saved" }, { label: "About Unplanned", href: "/about" }].map(({ href, label }) => (
          <Link key={href} href={href} className="block rounded-xl px-3 py-3 text-sm font-semibold hover:bg-forest/10" onClick={() => setMenuPath(null)}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
