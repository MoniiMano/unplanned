"use client";

import { AlertCircle, Compass, LayoutGrid, List, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { ExperienceCard } from "@/components/shared/experience-card";
import { categories } from "@/data/categories";
import { formatBudget, formatDuration } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  EMPTY_FILTERS,
  filterExperiences,
  formatMood,
  getOrigin,
  getSearchOptions,
  type DiscoverSort,
  type ExperienceFilters,
} from "../experience-search";
import { useExperiences } from "../use-experiences";
import { FilterDrawer } from "./filter-drawer";
import { DiscoverFilterFields, LocationOptions } from "./filter-fields";

const sorting: { id: DiscoverSort; label: string }[] = [
  { id: "recommended", label: "Recommended" },
  { id: "nearest", label: "Nearest first" },
  { id: "cost", label: "Lowest cost" },
  { id: "duration", label: "Shortest duration" },
];

const filterKeys = ["category", "budget", "distance", "duration", "mood"] as const;

function filterLabel(key: (typeof filterKeys)[number], filters: ExperienceFilters) {
  const value = filters[key];
  switch (key) {
    case "category": return categories.find(({ id }) => id === value)?.label ?? value;
    case "budget": return Number(value) === 0 ? "Free only" : `Up to ${formatBudget(Number(value))}`;
    case "distance": return `Within ${Number(value)} km`;
    case "duration": return `Up to ${formatDuration(Number(value))}`;
    case "mood": return formatMood(value);
  }
}

export function DiscoverPage({ initialFilters }: { initialFilters: ExperienceFilters }) {
  const [filters, setFilters] = useState(initialFilters);
  const [sort, setSort] = useState<DiscoverSort>("recommended");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerTrigger = useRef<HTMLButtonElement>(null);
  const query = useExperiences();
  const results = useMemo(() => filterExperiences(query.data ?? [], filters, sort), [query.data, filters, sort]);
  const options = useMemo(() => getSearchOptions(query.data ?? []), [query.data]);
  const selectedLocation = options.locations.find((location) => location.toLowerCase() === filters.location.toLowerCase()) ?? filters.location;
  const originName = getOrigin(filters.location, query.data).name;
  const activeFilters = filterKeys.filter((key) => filters[key] !== "");
  const hasResultsCount = query.data !== undefined;

  function update<K extends keyof ExperienceFilters>(key: K, value: ExperienceFilters[K]) {
    setFilters((previous) => ({ ...previous, [key]: value }));
  }

  function resetFilters() {
    setFilters((previous) => ({ ...EMPTY_FILTERS, q: previous.q, location: previous.location }));
  }

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pt-12 pb-18 sm:px-8 sm:pt-16 lg:px-12">
      <header className="mb-9 max-w-3xl">
        <p className="mb-4 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-forest uppercase">
          <Compass className="size-4" aria-hidden="true" /> The local edit
        </p>
        <h1 className="text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.99] font-extrabold tracking-[-0.06em] text-ink">
          Discover nearby<span className="text-forest">.</span>
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
          Find something worth stepping out for, from familiar favorites to places you haven’t thought to look.
        </p>
        <p className="mt-3 text-xs font-medium text-forest">Bengaluru sample guide · Costs and durations are estimates</p>
      </header>

      <div role="search" aria-label="Discover experiences" className="mb-7 grid gap-2 rounded-2xl border border-line bg-white/70 p-2 shadow-sm md:grid-cols-[minmax(0,1.5fr)_minmax(220px,0.65fr)]">
        <div className="flex items-center gap-3 rounded-xl px-3 focus-within:ring-2 focus-within:ring-forest/20">
          <Search className="size-5 shrink-0 text-forest" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search experiences"
            placeholder="Search experiences, places or keywords"
            value={filters.q}
            onChange={(event) => update("q", event.target.value)}
            className="h-12 w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          />
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-canvas px-3 focus-within:ring-2 focus-within:ring-forest/20">
          <MapPin className="size-5 shrink-0 text-forest" aria-hidden="true" />
          <select
            aria-label="Location"
            value={selectedLocation}
            onChange={(event) => update("location", event.target.value)}
            className="h-12 w-full min-w-0 bg-transparent text-sm font-medium text-ink outline-none"
          >
            <LocationOptions locations={options.locations} selected={selectedLocation} />
          </select>
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside aria-label="Experience filters" className="hidden rounded-2xl border border-line bg-white/45 p-5 lg:block">
          <div className="mb-6 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <SlidersHorizontal className="size-4 text-forest" aria-hidden="true" /> Filters
            </h2>
            <button type="button" onClick={resetFilters} className="text-xs font-bold text-forest underline underline-offset-4">Reset</button>
          </div>
          <DiscoverFilterFields filters={filters} update={update} moods={options.moods} originName={originName} />
        </aside>

        <section aria-label="Experience results" aria-busy={query.isPending}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <p aria-live="polite" className="text-sm font-bold text-ink">
              {hasResultsCount ? `${results.length} ${results.length === 1 ? "experience" : "experiences"}` : "Experiences"}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                ref={drawerTrigger}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={drawerOpen}
                onClick={() => setDrawerOpen(true)}
                className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white/65 px-3 text-sm font-semibold text-ink lg:hidden"
              >
                <SlidersHorizontal className="size-4 text-forest" aria-hidden="true" /> Filters
                {activeFilters.length > 0 && <span className="rounded-full bg-forest px-1.5 text-xs text-white">{activeFilters.length}</span>}
              </button>
              <select
                aria-label="Sort experiences"
                value={sort}
                onChange={(event) => {
                  const selected = sorting.find(({ id }) => id === event.target.value);
                  if (selected) setSort(selected.id);
                }}
                className="h-10 rounded-xl border border-line bg-white/65 px-2 text-sm font-semibold text-ink sm:px-3"
              >
                {sorting.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
              <div aria-label="Results layout" className="flex rounded-xl border border-line bg-white/65 p-1">
                {([{ id: "grid", icon: LayoutGrid }, { id: "list", icon: List }] as const).map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-label={`${id === "grid" ? "Grid" : "List"} view`}
                    aria-pressed={id === view}
                    onClick={() => setView(id)}
                    className={cn("grid size-8 place-items-center rounded-lg transition", id === view ? "bg-forest text-white" : "text-muted hover:text-forest")}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <ul aria-label="Active filters" className="mb-5 flex flex-wrap gap-2">
              {activeFilters.map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    aria-label={`Remove filter: ${filterLabel(key, filters)}`}
                    onClick={() => update(key, "")}
                    className="flex items-center gap-1.5 rounded-full border border-line bg-white/70 px-3 py-1.5 text-xs font-semibold text-forest hover:bg-white"
                  >
                    {filterLabel(key, filters)} <X className="size-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {query.isPending ? (
            <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <span className="sr-only">Loading experiences</span>
              {[0, 1, 2].map((index) => <div key={index} aria-hidden="true" className="h-72 rounded-2xl border border-line bg-white/60 motion-safe:animate-pulse" />)}
            </div>
          ) : query.isError && !query.data ? (
            <div role="alert" className="rounded-2xl border border-line bg-white/65 p-10 text-center">
              <AlertCircle className="mx-auto mb-4 size-8 text-forest" aria-hidden="true" />
              <h2 className="text-xl font-bold text-ink">We couldn’t load the experiences</h2>
              <p className="mt-2 text-sm text-muted">Try again to get back to exploring.</p>
              <button type="button" onClick={() => void query.refetch()} className="mt-5 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white">Try again</button>
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-white/45 p-10 text-center">
              <Search className="mx-auto mb-4 size-8 text-forest" aria-hidden="true" />
              <h2 className="text-xl font-bold text-ink">No experiences found</h2>
              <p className="mt-2 text-sm text-muted">Try a broader search, another location, or fewer filters.</p>
              <button type="button" onClick={() => setFilters({ ...EMPTY_FILTERS })} className="mt-5 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white">Clear search and filters</button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.24 }}
              className={cn("grid gap-5", view === "grid" && "sm:grid-cols-2 xl:grid-cols-3")}
            >
              {results.map((experience) => <ExperienceCard key={experience.id} experience={experience} variant={view} />)}
            </motion.div>
          )}
        </section>
      </div>

      {drawerOpen && (
        <FilterDrawer
          onClose={() => {
            setDrawerOpen(false);
            drawerTrigger.current?.focus({ preventScroll: true });
          }}
          onReset={resetFilters}
          count={hasResultsCount ? results.length : undefined}
        >
          <DiscoverFilterFields filters={filters} update={update} moods={options.moods} originName={originName} />
        </FilterDrawer>
      )}
    </div>
  );
}
