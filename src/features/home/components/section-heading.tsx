import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function SectionHeading({ eyebrow, title, detail, link }: { eyebrow: string; title: string; detail?: string; link?: { label: string; href: string } }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-6">
      <div>
        <p className="text-[10px] font-bold tracking-[.19em] text-rust uppercase">{eyebrow}</p>
        <h2 className="mt-1.5 text-[2rem] leading-tight font-extrabold tracking-[-.058em] text-deep sm:text-[2.4rem]">{title}</h2>
        {detail && <p className="mt-1.5 text-sm leading-6 text-muted">{detail}</p>}
      </div>
      {link && <Link href={link.href} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-xs font-bold text-deep transition-colors hover:border-forest/50">{link.label}<ArrowUpRight className="size-3.5" aria-hidden="true" /></Link>}
    </div>
  );
}
