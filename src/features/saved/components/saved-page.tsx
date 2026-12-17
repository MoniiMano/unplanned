"use client";

import { ArrowUpRight, Heart, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ExperienceCard } from "@/components/shared/experience-card";
import { CategoryOptions } from "@/features/discover/components/filter-fields";
import { searchExperiences } from "@/features/discover/experience-search";
import { getSavedExperiences } from "@/services/api-client";
import { useSavedStore } from "@/store/saved-store";

export function SavedPage() {
  const ids = useSavedStore((state) => state.ids);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const saved = getSavedExperiences(ids);
  const results = searchExperiences(saved, query).filter((item) => !category || item.category === category);

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pt-12 pb-18 sm:px-8 sm:pt-16 lg:px-12">
      <header className="max-w-3xl">
        <p className="mb-4 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-rust uppercase">
          <Heart className="size-4" aria-hidden="true" /> Your shortlist
        </p>
        <h1 className="text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.99] font-extrabold tracking-[-0.06em] text-ink">
          Saved places<span className="text-forest">.</span>
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
          A little list of places you’d like to go. Keep them here for later or add them to your next plan.
        </p>
      </header>

      {saved.length === 0 ? (
        <section className="mt-8 rounded-[1.65rem] border border-dashed border-line bg-white/55 px-5 py-12 text-center sm:mt-10 sm:py-16">
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-accent/15 text-rust">
            <Heart className="size-6" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">No saved places yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">Tap the heart on any experience to keep it here.</p>
          <Link href="/discover" className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-bold text-white hover:bg-deep">
            Discover experiences <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <section aria-label="Your saved places" className="mt-8 sm:mt-10">
          <div role="search" aria-label="Filter saved places" className="mb-5 grid gap-2 rounded-2xl border border-line bg-white/70 p-2 sm:grid-cols-[minmax(0,1fr)_230px]">
            <div className="flex items-center gap-3 rounded-xl px-3 focus-within:ring-2 focus-within:ring-forest/20">
              <Search className="size-5 shrink-0 text-forest" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search saved places"
                placeholder="Search saved places"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-12 w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
            </div>
            <select
              aria-label="Saved category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-12 rounded-xl bg-canvas px-3 text-sm font-semibold text-ink"
            >
              <CategoryOptions />
            </select>
          </div>

          <p aria-live="polite" className="mb-4 text-sm font-bold text-ink">
            {results.length} {results.length === 1 ? "saved place" : "saved places"}
          </p>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-white/45 p-9 text-center">
              <h2 className="text-xl font-extrabold text-ink">No saved places match</h2>
              <p className="mt-2 text-sm text-muted">Try another search or category.</p>
              <button
                type="button"
                onClick={() => { setQuery(""); setCategory(""); }}
                className="mt-4 text-sm font-bold text-forest underline underline-offset-4"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((experience) => (
                <li key={experience.id}>
                  <ExperienceCard experience={experience} showAdd />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
