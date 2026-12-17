import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { HowItWorks } from "@/features/home/components/how-it-works";

export const metadata: Metadata = { title: "About", description: "What Unplanned is, how the Bengaluru sample guide works, and what to know before going." };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1376px] space-y-12 px-5 pt-10 pb-16 sm:px-8 sm:pt-14 lg:px-12">
      <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold tracking-[.18em] text-rust uppercase"><Compass className="size-4" aria-hidden="true" /> About Unplanned</p>
          <h1 className="mt-3 max-w-[610px] text-4xl leading-[1.07] font-extrabold tracking-[-.065em] text-deep sm:text-6xl">A little free time can go a long way.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-muted">Unplanned helps you find things to do close to home. Start with the hours you have, what you want to spend, or how you’re feeling, and see what fits.</p>
          <ButtonLink href="/discover" className="mt-6">Explore Bengaluru <ArrowUpRight className="size-4" aria-hidden="true" /></ButtonLink>
        </div>
        <div className="relative aspect-[1.65] overflow-hidden rounded-[1.65rem] bg-forest">
          <Image src="/images/hero.webp" alt="Sunrise over a sea of clouds seen from a grassy hillside" fill sizes="(max-width: 1023px) 95vw, 48vw" className="object-cover" />
        </div>
      </section>
      <HowItWorks />
      <section className="grid gap-5 rounded-3xl border border-line bg-white p-6 sm:grid-cols-2 sm:p-8">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">What’s in the guide</h2>
          <p className="mt-2 text-sm leading-6 text-muted">This version starts with an illustrative Bengaluru catalog. Photos are illustrative, and visits, budgets, and travel times are estimates. Check current prices, access, and opening hours with the venue before setting out.</p>
        </div>
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">No account needed</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Saved places, drafts, and trips stay in this browser. You can share an itinerary using its share link, even when the recipient hasn’t used Unplanned before.</p>
        </div>
      </section>
    </div>
  );
}
