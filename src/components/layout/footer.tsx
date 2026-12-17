import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";
import { Brand } from "./brand";

const columns = [
  { title: "Explore", links: [["Discover", "/discover"], ["Surprise me", "/adventure"], ["Explore the map", "/map"]] },
  { title: "Make it yours", links: [["Plan my day", "/plan"], ["Saved places", "/saved"], ["My trips", "/trips"]] },
  { title: "Unplanned", links: [["About us", "/about"]] },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-[#efede4] pb-20 md:pb-0">
      <div className="mx-auto max-w-[1376px] px-5 pt-12 sm:px-8 lg:px-12">
        <div className="grid gap-8 pb-10 sm:grid-cols-[1.3fr_2fr] lg:gap-16">
          <div>
            <Brand />
            <p className="mt-4 max-w-[240px] text-sm leading-6 text-muted">Good stories rarely start with a perfect plan.</p>
            <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-forest"><MapPin className="size-3.5" aria-hidden="true" /> First stop: Bengaluru, India</p>
          </div>
          <div className="grid grid-cols-2 gap-6 min-[430px]:grid-cols-3">
            {columns.map(({ title, links }) => (
              <div key={title}>
                <h2 className="mb-3 text-sm font-extrabold">{title}</h2>
                <ul className="space-y-2.5">
                  {links.map(([label, href]) => (
                    <li key={href}><Link href={href} className="group inline-flex items-center gap-1 text-[13px] text-muted hover:text-deep">{label}<ArrowUpRight aria-hidden="true" className="size-3 opacity-0 group-hover:opacity-100" /></Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-[#e1dccf] py-5 text-xs text-muted sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Unplanned</span>
          <span>Sample experiences · Estimates only · <a href="/images/credits.html" className="underline underline-offset-3 hover:text-deep">Photo credits</a></span>
        </div>
      </div>
    </footer>
  );
}
