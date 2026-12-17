import { ArrowDownRight, ArrowLeft, ArrowUpRight, Clock3, IndianRupee, MapPin, Sparkles, Sun } from "lucide-react";
import Link from "next/link";
import { ExperienceCard } from "@/components/shared/experience-card";
import { categories } from "@/data/categories";
import { MapPreview } from "@/features/map/components/map-preview";
import { formatBudget, formatDuration } from "@/lib/formatters";
import type { Experience, ExperienceCategory } from "@/types/experience";
import { ExperienceGallery } from "./experience-gallery";
import { PlaceActions } from "./place-actions";

const visitorTips: Record<ExperienceCategory, string> = {
  nature: "Bring water, check the weather, and stick to marked paths where they’re provided.",
  adventure: "Check access and weather before leaving, and bring footwear suited to the terrain.",
  food: "Check the menu and last-order times before making a special trip.",
  culture: "Check for ticketing, dress, or photography rules ahead of your visit.",
  relaxation: "Leave yourself a little extra time so you don’t have to rush to your next stop.",
  art: "Check what’s on and whether entry, tours, or workshops need a reservation.",
  photography: "Check the light and any photography restrictions before packing your gear.",
  nightlife: "Check the event schedule and plan how you’ll get home before heading out.",
};

export function PlaceDetail({ experience, nearby }: { experience: Experience; nearby: Experience[] }) {
  const category = categories.find(({ id }) => id === experience.category)?.label ?? experience.category;
  const photos = [...new Set([experience.image, ...(experience.gallery ?? [])].filter(Boolean))];
  const { location } = experience;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`;

  return (
    <article className="mx-auto w-full max-w-[1320px] px-4 pt-8 pb-18 sm:px-8 sm:pt-12 lg:px-12">
      <Link href="/discover" className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-forest underline-offset-4 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to discover
      </Link>
      <header className="mb-7">
        <p className="mb-3 flex flex-wrap items-center gap-3 text-xs font-bold tracking-[0.16em] text-forest uppercase">
          <span className="rounded-full bg-forest/10 px-3 py-1.5">{category}</span>
          {experience.hiddenGem && <span className="flex items-center gap-1.5 text-rust"><Sparkles className="size-4" aria-hidden="true" /> Hidden gem</span>}
        </p>
        <h1 className="max-w-5xl text-[clamp(2.5rem,7vw,5.25rem)] leading-[0.99] font-extrabold tracking-[-0.06em] text-ink">
          {experience.name}
        </h1>
        <p className="mt-4 flex items-center gap-2 text-sm font-medium text-muted sm:text-base">
          <MapPin className="size-4 shrink-0 text-forest" aria-hidden="true" />
          {location.name}{location.name === location.city ? "" : `, ${location.city}`}
        </p>
      </header>

      <ExperienceGallery key={experience.id} name={experience.name} photos={photos} />

      <div className="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)] lg:gap-16">
        <aside aria-labelledby="plan-this-visit" className="rounded-[1.65rem] border border-line bg-white/70 p-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 sm:p-7">
          <p className="mb-2 text-xs font-bold tracking-[0.16em] text-rust uppercase">The essentials</p>
          <h2 id="plan-this-visit" className="text-2xl font-extrabold tracking-tight text-ink">Plan this visit</h2>
          <dl className="my-5 divide-y divide-line border-y border-line">
            <div className="flex items-start gap-3 py-3">
              <IndianRupee className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-muted">Estimated cost per person</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">{experience.estimatedCost === 0 ? "Free" : formatBudget(experience.estimatedCost)}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3 py-3">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-muted">Typical visit</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">{formatDuration(experience.estimatedDuration)}</dd>
              </div>
            </div>
            {experience.openingHours && (
              <div className="flex items-start gap-3 py-3">
                <Sun className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
                <div>
                  <dt className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted">
                    Opening hours <span className="rounded-full bg-accent/15 px-2 py-0.5 font-bold text-rust">Unverified</span>
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-ink">{experience.openingHours}</dd>
                </div>
              </div>
            )}
          </dl>
          <PlaceActions id={experience.id} />
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Sample listing. Check current prices, opening hours, and availability with the venue before you go.
          </p>
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <section aria-labelledby="about-experience" className="mb-8">
            <h2 id="about-experience" className="text-2xl font-extrabold tracking-tight text-ink">What to expect</h2>
            <p className="mt-3 text-base leading-7 text-muted sm:text-lg sm:leading-8">{experience.description}</p>
            {!!experience.highlights?.length && (
              <ul aria-label="Highlights" className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {experience.highlights.map((highlight, index) => (
                  <li key={`${highlight}-${index}`} className="flex items-start gap-2.5 rounded-xl border border-line bg-white/45 p-3 text-sm leading-5 text-ink">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-rust" aria-hidden="true" /> {highlight}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="visitor-tips" className="rounded-[1.65rem] border border-forest/15 bg-forest/7 p-5 sm:p-7">
            <h2 id="visitor-tips" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-ink">
              <Sun className="size-5 text-forest" aria-hidden="true" /> Visitor tips
            </h2>
            <ul className="mt-4 space-y-3 pl-5 text-sm leading-6 text-ink">
              <li className="list-disc marker:text-forest"><strong>Best time to visit:</strong> {experience.bestTimeToVisit}</li>
              <li className="list-disc marker:text-forest">{visitorTips[experience.category]}</li>
            </ul>
          </section>
          <section aria-labelledby="experience-location" className="mt-9">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="experience-location" className="text-2xl font-extrabold tracking-tight text-ink">On the map</h2>
              <a href={directions} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-forest underline-offset-4 hover:underline">
                Get directions <ArrowUpRight className="size-4" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
            <MapPreview experiences={[experience]} selectedId={experience.id} className="h-64 border border-line sm:h-80" />
          </section>
        </div>
      </div>

      {nearby.length > 0 && (
        <section aria-labelledby="nearby-experiences" className="mt-14 border-t border-line pt-9 sm:mt-18">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-[0.16em] text-rust uppercase">
                <ArrowDownRight className="size-4" aria-hidden="true" /> While you’re there
              </p>
              <h2 id="nearby-experiences" className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">More nearby</h2>
            </div>
            <Link href="/discover" className="inline-flex items-center gap-1.5 text-sm font-bold text-forest underline-offset-4 hover:underline">
              Explore all experiences <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map((item) => <ExperienceCard key={item.id} experience={item} />)}
          </div>
        </section>
      )}
    </article>
  );
}
