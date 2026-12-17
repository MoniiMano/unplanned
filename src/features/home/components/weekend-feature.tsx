import { ArrowUpRight, CalendarDays } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import type { Experience } from "@/types/experience";

export function WeekendFeature({ experience }: { experience: Experience }) {
  return (
    <section className="isolate grid overflow-hidden rounded-[1.65rem] bg-deep text-white sm:grid-cols-[1fr_1.2fr]">
      <div className="flex flex-col items-start justify-center p-7 sm:p-8 lg:p-12">
        <p className="flex items-center gap-2 text-[10px] font-bold tracking-[.19em] text-[#cbd6c0] uppercase"><CalendarDays className="size-4" aria-hidden="true" /> The weekend edit</p>
        <h2 className="mt-4 max-w-md text-3xl leading-tight font-extrabold tracking-[-.055em] sm:text-4xl lg:text-5xl">Weekend adventures</h2>
        <p className="mt-3 max-w-xs text-sm leading-6 text-[#e2e8de]">Trade your usual routine for a day outside. Find a hike, a lakeside escape, or somewhere new for lunch.</p>
        <ButtonLink href={`/places/${experience.slug}`} variant="light" className="mt-6">Explore a weekend idea <ArrowUpRight className="size-4" aria-hidden="true" /></ButtonLink>
      </div>
      <div className="relative min-h-56 sm:min-h-80">
        <Image src={experience.image} alt="" fill sizes="(max-width: 640px) 95vw, 55vw" className="object-cover" />
      </div>
    </section>
  );
}
