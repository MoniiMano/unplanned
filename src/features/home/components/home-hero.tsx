import { ArrowRight, Compass, MapPin, Route, Sparkle } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { DiscoverySearch } from "./discovery-search";

export function HomeHero() {
  return (
    <section className="mx-auto max-w-[1376px] px-5 pt-9 sm:px-8 sm:pt-12 lg:px-12 lg:pt-11" aria-labelledby="home-heading">
      <div className="grid items-center gap-8 lg:grid-cols-[.96fr_1.04fr] lg:gap-9">
        <div className="max-w-[620px] lg:pb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#dfdfd1] bg-[#eeefe5] px-3 py-1.5 text-[10px] font-bold tracking-[.15em] text-deep uppercase">
            <Sparkle className="size-3.5 text-forest" fill="currentColor" aria-hidden="true" /> The good kind of getting lost
          </div>
          <h1 id="home-heading" className="mt-5 text-[clamp(2.65rem,7vw,4.2rem)] leading-[1.035] font-extrabold tracking-[-.075em] text-[#263329] lg:text-[clamp(2.9rem,4.66vw,4.48rem)]">
            <span className="block">Don&apos;t plan everything.</span>
            <span className="block text-forest">Discover something.</span>
          </h1>
          <p className="mt-5 max-w-[400px] text-[15px] leading-7 text-[#66675e] sm:text-[17px]">
            Find unexpected places, unique experiences and little adventures around you.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <ButtonLink href="/discover" className="gap-2.5 sm:px-5">Explore Experiences <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>
            <ButtonLink href="/plan" variant="outline"><Route className="size-4 text-forest" aria-hidden="true" /> Plan My Day</ButtonLink>
          </div>
          <p className="mt-5 flex items-center gap-1.5 text-xs font-medium text-muted"><MapPin className="size-3.5 text-forest" aria-hidden="true" /> Starting in Bengaluru, India</p>
        </div>

        <figure className="relative isolate min-h-0 overflow-hidden rounded-[1.5rem] bg-[#727d5f] sm:rounded-[2rem]">
          <div className="relative aspect-[1.62] sm:aspect-[1.65] lg:aspect-[1.4]">
            <Image src="/images/hero.webp" alt="Sunrise over a sea of clouds seen from a grassy hillside" fill sizes="(max-width: 1023px) 95vw, (max-width: 1376px) 50vw, 650px" preload className="object-cover" />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-black/60 to-transparent" aria-hidden="true" />
          <figcaption className="absolute inset-x-0 bottom-6 flex items-end justify-between px-5 text-white sm:bottom-7 sm:px-7 lg:bottom-13">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full border border-white/60"><MapPin className="size-4" aria-hidden="true" /></span>
              <span><span className="block text-[9px] font-bold tracking-[.19em] text-white/85 uppercase">Out of the ordinary</span><span className="mt-1 block font-heading text-base leading-none font-extrabold sm:text-lg">Take the scenic route.</span></span>
            </div>
            <Compass className="mb-1 size-6 rotate-12 text-white/85" strokeWidth={1.4} aria-hidden="true" />
          </figcaption>
        </figure>
      </div>
      <DiscoverySearch />
    </section>
  );
}
