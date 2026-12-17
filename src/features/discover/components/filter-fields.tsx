"use client";

import type { ReactNode } from "react";
import { categories } from "@/data/categories";
import { formatBudget, formatDuration } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { formatMood, type ExperienceFilters } from "../experience-search";

export const selectClassName =
  "h-11 w-full rounded-xl border border-line bg-white/70 px-3 text-sm text-ink outline-none transition focus-visible:border-forest focus-visible:ring-2 focus-visible:ring-forest/20";

const budgetChoices = ["0", "300", "500", "1000", "1500", "2000", "2500", "5000"];
const distanceChoices = ["5", "10", "20", "40", "75", "150"];
const durationChoices = ["60", "90", "120", "180", "240", "360", "480"];

function including(choices: string[], selected = "") {
  return selected && !choices.includes(selected)
    ? [...choices, selected].sort((a, b) => Number(a) - Number(b))
    : choices;
}

export function FilterField({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("grid min-w-0 gap-2 text-sm font-semibold text-ink", className)}>
      {label}
      {children}
    </label>
  );
}

export function CategoryOptions() {
  return (
    <>
      <option value="">All categories</option>
      {categories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
    </>
  );
}

export function BudgetOptions({ selected }: { selected?: string }) {
  return (
    <>
      <option value="">Any budget</option>
      {including(budgetChoices, selected).map((value) => (
        <option key={value} value={value}>
          {Number(value) === 0 ? "Free only" : `Up to ${formatBudget(Number(value))}`}
        </option>
      ))}
    </>
  );
}

export function DistanceOptions({ selected }: { selected?: string }) {
  return (
    <>
      <option value="">Any distance</option>
      {including(distanceChoices, selected).map((value) => (
        <option key={value} value={value}>Within {Number(value)} km</option>
      ))}
    </>
  );
}

export function DurationOptions({ selected }: { selected?: string }) {
  return (
    <>
      <option value="">Any duration</option>
      {including(durationChoices, selected).map((value) => (
        <option key={value} value={value}>Up to {formatDuration(Number(value))}</option>
      ))}
    </>
  );
}

export function MoodOptions({ moods, selected }: { moods: string[]; selected?: string }) {
  const options = selected && !moods.includes(selected) ? [selected, ...moods] : moods;
  return (
    <>
      <option value="">Any mood</option>
      {options.map((mood) => <option key={mood} value={mood}>{formatMood(mood)}</option>)}
    </>
  );
}

export function LocationOptions({
  locations,
  selected,
}: {
  locations: string[];
  selected?: string;
}) {
  const options = selected && !locations.includes(selected) ? [selected, ...locations] : locations;
  return (
    <>
      <option value="">All locations</option>
      {options.map((location) => <option key={location} value={location}>{location}</option>)}
    </>
  );
}

export function DiscoverFilterFields({
  filters,
  update,
  moods,
  originName,
}: {
  filters: ExperienceFilters;
  update: <K extends keyof ExperienceFilters>(key: K, value: ExperienceFilters[K]) => void;
  moods: string[];
  originName: string;
}) {
  return (
    <div className="space-y-5">
      <FilterField label="Category">
        <select
          className={selectClassName}
          value={filters.category}
          onChange={(event) => {
            const category = categories.find(({ id }) => id === event.target.value);
            update("category", category?.id ?? "");
          }}
        >
          <CategoryOptions />
        </select>
      </FilterField>
      <FilterField label="Budget per person">
        <select className={selectClassName} value={filters.budget} onChange={(event) => update("budget", event.target.value)}>
          <BudgetOptions selected={filters.budget} />
        </select>
      </FilterField>
      <FilterField label="Distance">
        <select className={selectClassName} value={filters.distance} onChange={(event) => update("distance", event.target.value)}>
          <DistanceOptions selected={filters.distance} />
        </select>
      </FilterField>
      <p className="-mt-3 text-xs leading-relaxed text-muted">Straight-line distance from {originName}.</p>
      <FilterField label="Duration">
        <select className={selectClassName} value={filters.duration} onChange={(event) => update("duration", event.target.value)}>
          <DurationOptions selected={filters.duration} />
        </select>
      </FilterField>
      <FilterField label="Mood">
        <select className={selectClassName} value={filters.mood} onChange={(event) => update("mood", event.target.value)}>
          <MoodOptions moods={moods} selected={filters.mood} />
        </select>
      </FilterField>
    </div>
  );
}
