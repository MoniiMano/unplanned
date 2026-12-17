"use client";

import { AlertCircle, Clock3, Map, Wallet } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { MapPreview } from "@/features/map/components/map-preview";
import { formatBudget, formatDuration } from "@/lib/formatters";
import type { Itinerary } from "@/types/itinerary";
import { itineraryNotes } from "../itinerary-service";
import { ItineraryTimeline } from "./itinerary-timeline";

export function ItineraryOverview({ itinerary, controls, picker, actions }: {
  itinerary: Itinerary;
  controls?: ComponentProps<typeof ItineraryTimeline>["controls"];
  picker?: ReactNode;
  actions?: ReactNode;
}) {
  const [selectedId, setSelectedId] = useState<string>();
  const { totals, preferences } = itinerary;
  const notes = itineraryNotes(itinerary);
  const activeId = itinerary.stops.some(({ experience }) => experience.id === selectedId) ? selectedId : undefined;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <ItineraryTimeline itinerary={itinerary} controls={controls} picker={picker} actions={actions}
        selectedId={activeId} onSelect={setSelectedId} />
      <aside className="grid min-w-0 content-start gap-5">
        <section className="rounded-3xl border border-line bg-white p-5 sm:p-6" aria-labelledby="estimates-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="estimates-heading" className="text-xl font-extrabold tracking-tight">Trip estimates</h2>
            <span className="rounded-full bg-forest/10 px-2.5 py-1 text-[0.65rem] font-semibold text-deep">Sample data</span>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
            <div className="min-w-0 rounded-2xl bg-canvas p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted"><Wallet className="size-4 shrink-0 text-forest" aria-hidden="true" /> Group cost</dt>
              <dd className="mt-1 break-words font-heading text-lg font-extrabold tracking-tight sm:text-xl">≈ {formatBudget(totals.groupCost)}</dd>
              <dd className="mt-1 text-[0.7rem] leading-5 text-muted">of {formatBudget(preferences.budget)} budget</dd>
              <dd className="text-[0.7rem] leading-5 text-muted">{totals.groupCost > preferences.budget
                ? `${formatBudget(totals.groupCost - preferences.budget)} over budget`
                : `${formatBudget(preferences.budget - totals.groupCost)} remaining`}</dd>
            </div>
            <div className="min-w-0 rounded-2xl bg-canvas p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted"><Clock3 className="size-4 shrink-0 text-forest" aria-hidden="true" /> Total time</dt>
              <dd className="mt-1 font-heading text-lg font-extrabold tracking-tight sm:text-xl">≈ {formatDuration(totals.durationMinutes)}</dd>
              <dd className="mt-1 text-[0.7rem] leading-5 text-muted">of {formatDuration(preferences.durationMinutes)} available</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-muted">{formatDuration(totals.activityMinutes)} at stops + {formatDuration(totals.travelMinutes)} in transit · approx. {totals.travelDistanceKm.toFixed(1)} km.</p>
          <p className="mt-2 text-xs leading-5 text-muted">Activity prices are for {preferences.people === 1 ? "one person" : `all ${preferences.people} people`}. Transport fares, live traffic, and the trip back are not included.</p>
          {notes.length > 0 && (
            <ul className="mt-3 grid gap-2 rounded-xl bg-accent/10 p-3 text-xs leading-5 text-rust" aria-label="Plan limit notes">
              {notes.map((note) => <li key={note} className="flex gap-2"><AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{note}</li>)}
            </ul>
          )}
        </section>
        <section className="min-w-0 rounded-3xl border border-line bg-white p-5 sm:p-6" aria-labelledby="route-map-heading">
          <h2 id="route-map-heading" className="flex items-center gap-2 text-xl font-extrabold tracking-tight"><Map className="size-5 text-forest" aria-hidden="true" /> Route map</h2>
          <p className="mt-1 mb-4 text-xs leading-5 text-muted">A line between your stops, not turn-by-turn directions.</p>
          <MapPreview className="h-68 rounded-2xl" route={itinerary.route} origin={itinerary.startLocation}
            experiences={itinerary.stops.map(({ experience }) => experience)} selectedId={activeId} onSelect={setSelectedId} />
        </section>
      </aside>
    </div>
  );
}
