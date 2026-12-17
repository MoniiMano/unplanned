"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, ChevronDown, Compass, List, Map as MapIcon, MapPin, Navigation, Radar } from "lucide-react";
import { ExperienceCard } from "@/components/shared/experience-card";
import { categories } from "@/data/categories";
import { BENGALURU, LOCATIONS } from "@/lib/constants";
import { formatBudget, formatDuration } from "@/lib/formatters";
import { cn, distanceKm } from "@/lib/utils";
import type { Experience, ExperienceCategory } from "@/types/experience";
import type { Location } from "@/types/location";
import { mapCategories } from "../map-categories";
import { hasMapCoordinates } from "../map-model";
import { LocationPicker } from "./location-picker";
import { MapPreview } from "./map-preview";

const radiusOptions = [5, 15, 30, 60, 100];

function getPlaces(experiences: Experience[]) {
  const places = new Map<string, Location>();
  for (const place of [...LOCATIONS, ...experiences.map((item) => item.location)]) {
    const key = `${place.name}:${place.city}`.toLowerCase();
    if (hasMapCoordinates(place) && !places.has(key)) places.set(key, place);
  }
  return [...places.values()];
}

function formatDistance(distance: number) {
  if (distance < 0.05) return "At search point";
  return `${distance < 10 ? distance.toFixed(1) : Math.round(distance)} km`;
}

export function MapExplorer({ experiences }: { experiences: Experience[] }) {
  const [origin, setOrigin] = useState(BENGALURU);
  const [radius, setRadius] = useState<number | null>(null);
  const [category, setCategory] = useState<ExperienceCategory | "all">("all");
  const [selectedId, setSelectedId] = useState<string>();
  const [view, setView] = useState<"map" | "list">("map");
  const places = useMemo(() => getPlaces(experiences), [experiences]);
  const nearby = useMemo(() => experiences
    .filter((item) => hasMapCoordinates(item.location) && (category === "all" || item.category === category))
    .map((experience) => ({ experience, distance: distanceKm(origin, experience.location) }))
    .filter(({ distance }) => radius === null || distance <= radius)
    .sort((a, b) => a.distance - b.distance || a.experience.name.localeCompare(b.experience.name)),
  [category, experiences, origin, radius]);
  const pins = useMemo(() => nearby.map(({ experience }) => experience), [nearby]);
  const hasFilters = category !== "all" || radius !== null || origin !== BENGALURU;

  function chooseLocation(place: Location) {
    setOrigin(place);
    setRadius((current) => current ?? 15);
    setSelectedId(undefined);
  }

  function clearFilters() {
    setOrigin(BENGALURU);
    setRadius(null);
    setCategory("all");
    setSelectedId(undefined);
  }

  function chooseCategory(next: typeof category) {
    setCategory(next);
    setSelectedId(undefined);
  }

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pt-9 pb-16 sm:px-8 sm:pt-14 lg:px-12">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-forest uppercase">
            <Compass className="size-4" aria-hidden="true" />
            A local field guide
          </p>
          <h1 className="text-[clamp(2.65rem,6.7vw,5.25rem)] leading-[0.99] font-extrabold tracking-[-0.06em] text-ink">
            Explore the map<span className="text-accent">.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:mt-4 sm:text-base">
            Pick a starting point, follow a pin, and find something worth stepping out for.
          </p>
        </div>
        <div className="hidden items-center gap-2 rounded-full border border-line bg-white/70 px-4 py-2 text-xs font-semibold tracking-wide text-forest md:flex">
          <MapPin className="size-4" aria-hidden="true" />
          Bengaluru &amp; nearby
        </div>
      </header>

      <section aria-label="Map filters" className="relative z-10 rounded-2xl border border-line bg-white/75 p-3 sm:p-4">
        <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-end gap-2.5 sm:flex sm:flex-wrap sm:gap-4">
          <div className="min-w-0 sm:w-68">
            <LocationPicker places={places} value={origin} onChange={chooseLocation} />
          </div>
          <div className="min-w-0 sm:w-43">
            <label htmlFor="map-radius" className="mb-1.5 block text-xs font-bold text-ink">Distance</label>
            <div className="relative">
              <Radar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-forest" aria-hidden="true" />
              <select
                id="map-radius"
                value={radius ?? ""}
                onChange={(event) => {
                  setRadius(event.target.value ? Number(event.target.value) : null);
                  setSelectedId(undefined);
                }}
                className="h-11 w-full appearance-none rounded-xl border border-line bg-white pr-7 pl-9 text-sm font-medium text-ink"
              >
                <option value="">Any distance</option>
                {radiusOptions.map((option) => <option key={option} value={option}>Within {option} km</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            </div>
          </div>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="col-span-2 w-fit px-1 text-xs font-bold text-forest underline underline-offset-4 sm:mb-3">
              Reset filters
            </button>
          )}
        </div>
        <div role="group" aria-label="Experience category" className="-mx-1.5 mt-2.5 flex gap-1.5 overflow-x-auto px-1.5 py-1.5 sm:flex-wrap">
          <button type="button" aria-pressed={category === "all"} onClick={() => chooseCategory("all")} className={chipClass(category === "all")}>
            All places
          </button>
          {categories.map(({ id, label }) => {
            const Icon = mapCategories[id].icon;
            return (
              <button key={id} type="button" aria-pressed={category === id} onClick={() => chooseCategory(id)} className={chipClass(category === id)}>
                <Icon className="size-3.5" aria-hidden="true" /> {label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 lg:hidden">
        <div role="group" aria-label="Map or list view" className="inline-flex gap-1 rounded-full border border-line bg-white p-1">
          {([{ id: "map", label: "Map", icon: MapIcon }, { id: "list", label: "List", icon: List }] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold", view === id ? "bg-forest text-white" : "text-forest hover:bg-canvas")}
            >
              <Icon className="size-3.5" aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-xs font-semibold text-muted">
          {pinCount(nearby.length)}
        </p>
      </div>

      <div className="mt-3 grid gap-3 lg:mt-4 lg:h-[36rem] lg:grid-cols-[minmax(19rem,0.42fr)_minmax(0,1fr)] xl:h-[39rem]">
        <section
          aria-labelledby="nearby-experiences"
          className={cn(
            "min-h-0 flex-col overflow-hidden rounded-3xl border border-line bg-white lg:flex",
            view === "list" ? "flex" : "hidden",
          )}
        >
          <div className="shrink-0 border-b border-line px-5 pt-4 pb-3.5">
            <div className="mb-1 flex items-center gap-1.5 text-[0.65rem] font-bold tracking-widest text-forest uppercase">
              <Navigation className="size-3.5" aria-hidden="true" /> Nearest first
            </div>
            <h2 id="nearby-experiences" className="text-xl font-extrabold tracking-tight text-ink">Nearby experiences</h2>
            <p aria-live="polite" className="mt-1 text-xs text-muted">{pinCount(nearby.length)} near {origin.name}</p>
          </div>
          {nearby.length ? (
            <ul className="min-h-0 divide-y divide-line lg:overflow-y-auto lg:overscroll-contain">
              {nearby.map(({ experience, distance }) => (
                <ExperienceRow
                  key={experience.id}
                  experience={experience}
                  distance={distance}
                  selected={selectedId === experience.id}
                  onSelect={() => setSelectedId(selectedId === experience.id ? undefined : experience.id)}
                />
              ))}
            </ul>
          ) : (
            <div className="grid min-h-44 content-center justify-items-center gap-2 p-6 text-center">
              <MapPin className="mb-1 size-6 text-forest" aria-hidden="true" />
              <h3 className="text-base font-extrabold text-ink">No places in this area yet</h3>
              <p className="text-sm leading-5 text-muted">Try a wider distance or another category.</p>
              <button type="button" onClick={clearFilters} className="mt-1 text-sm font-bold text-forest underline underline-offset-4">Reset filters</button>
            </div>
          )}
        </section>

        <div className={cn("min-h-0 min-w-0 lg:block", view === "map" ? "block" : "hidden")}>
          <MapPreview
            experiences={pins}
            origin={origin}
            selectedId={selectedId}
            onSelect={setSelectedId}
            className="h-[min(62svh,36rem)] min-h-88 border border-line lg:h-full lg:min-h-0"
          />
          {!nearby.length && (
            <p role="status" className="mt-2 text-sm text-muted lg:hidden">
              No matches here. Try a wider distance or another category.
            </p>
          )}
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted">
        Sample experiences · Distances are measured in a straight line from {origin.name}, not by road.
      </p>
    </div>
  );
}

function chipClass(active: boolean) {
  return cn(
    "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-offset-1",
    active ? "border-forest bg-forest text-white" : "border-line bg-white text-ink hover:border-forest/45 hover:text-forest",
  );
}

function pinCount(count: number) {
  return `${count} ${count === 1 ? "experience" : "experiences"}`;
}

function ExperienceRow({
  experience,
  distance,
  selected,
  onSelect,
}: {
  experience: Experience;
  distance: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const { icon: Icon, color } = mapCategories[experience.category];
  const previewId = `map-preview-${experience.id}`;
  return (
    <li className={selected ? "bg-forest/5" : undefined}>
      <button
        type="button"
        aria-expanded={selected}
        aria-controls={selected ? previewId : undefined}
        onClick={onSelect}
        className="group flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-canvas focus-visible:outline-offset-[-3px]"
      >
        <span
          className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl"
          style={{ color, backgroundColor: `${color}15` }}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-snug font-extrabold text-ink">{experience.name}</span>
          <span className="mt-0.5 block text-xs leading-5 text-muted">{experience.location.name}</span>
          <span className="mt-1.5 flex flex-wrap gap-x-1.5 text-[0.7rem] leading-4 font-medium text-forest">
            <span>{formatDistance(distance)}</span><span aria-hidden="true">·</span>
            <span>{formatBudget(experience.estimatedCost)}</span><span aria-hidden="true">·</span>
            <span>{formatDuration(experience.estimatedDuration)}</span>
          </span>
        </span>
        <ArrowUpRight className="mt-1 size-4 shrink-0 text-forest opacity-60 transition-opacity group-hover:opacity-100" aria-hidden="true" />
      </button>
      {selected && (
        <div id={previewId} className="px-4 pb-4">
          <ExperienceCard experience={experience} />
        </div>
      )}
    </li>
  );
}
