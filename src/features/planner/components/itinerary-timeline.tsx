"use client";

import Image from "next/image";
import { ArrowDown, ArrowLeftRight, ArrowUp, Clock3, MapPin, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { formatBudget, formatDuration } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Itinerary } from "@/types/itinerary";
import { displayClock, travelModeLabels } from "../planner-options";

interface TimelineControls {
  onMove: (id: string, direction: -1 | 1) => void;
  onRemove: (id: string) => void;
  onReplace: (id: string) => void;
}

export function ItineraryTimeline({ itinerary, selectedId, onSelect, controls, picker, actions }: {
  itinerary: Itinerary;
  selectedId?: string;
  onSelect: (id: string) => void;
  controls?: TimelineControls;
  picker?: ReactNode;
  actions?: ReactNode;
}) {
  const [hours, minutes] = itinerary.preferences.startTime.split(":").map(Number);

  return (
    <section className="min-w-0 rounded-3xl border border-line bg-white p-5 sm:p-7" aria-labelledby="timeline-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[0.66rem] font-bold tracking-[0.18em] text-forest uppercase">At your own pace</p>
          <h2 id="timeline-heading" className="mt-1 text-2xl font-extrabold tracking-tight">Your timeline</h2>
        </div>
        {actions}
      </div>
      {picker}
      <div className="mt-6 flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-forest text-white"><MapPin className="size-4" aria-hidden="true" /></span>
        <div>
          <p className="text-xs font-semibold tracking-wide text-forest uppercase">{displayClock(hours * 60 + minutes)} · Start</p>
          <p className="mt-0.5 text-sm font-bold">{itinerary.startLocation.name}</p>
        </div>
      </div>
      {itinerary.stops.length ? (
        <ol className="ml-[15px] mt-2 border-l border-dashed border-forest/35 pl-4 sm:pl-5">
          {itinerary.stops.map(({ experience, travel, arrivalMinute, departureMinute, groupCost }, index) => (
            <li key={experience.id} className="relative pt-3">
              <span className="absolute top-11 -left-[1.65rem] grid size-5 place-items-center rounded-full bg-forest text-[0.6rem] font-bold text-white sm:-left-[1.9rem]" aria-hidden="true">{index + 1}</span>
              <p className="mb-1.5 flex flex-wrap items-center gap-x-1.5 text-[0.7rem] leading-5 text-muted">
                <Clock3 className="size-3 text-forest" aria-hidden="true" />
                {travel.minutes > 0
                  ? `≈ ${formatDuration(travel.minutes)} travel · ${travel.distanceKm.toFixed(1)} km · ${travelModeLabels[itinerary.preferences.travelMode]}`
                  : "No additional travel estimated"}
              </p>
              <article className={cn(
                "min-w-0 rounded-2xl border p-3 transition-colors sm:p-4",
                selectedId === experience.id ? "border-forest/60 bg-forest/5" : "border-line bg-canvas/65",
              )}>
                <div className="flex items-start gap-3">
                  {experience.image && <div className="relative hidden size-14 shrink-0 overflow-hidden rounded-xl bg-forest/10 min-[400px]:block">
                    <Image src={experience.image} alt="" fill sizes="56px" className="object-cover" />
                  </div>}
                  <div className="min-w-0">
                    <p className="text-[0.68rem] font-semibold text-forest">{displayClock(arrivalMinute)} – {displayClock(departureMinute)}</p>
                    <h3 className="mt-0.5 text-base font-extrabold leading-snug tracking-tight">
                      <button type="button" className="text-left hover:underline" onClick={() => onSelect(experience.id)} aria-pressed={selectedId === experience.id} title="Highlight on the route map">
                        {experience.name}
                      </button>
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-muted">{experience.location.name} · {formatDuration(experience.estimatedDuration)} · {groupCost === 0 ? "Free estimate" : `≈ ${formatBudget(groupCost)} for group`}</p>
                  </div>
                </div>
                {controls && (
                  <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-line pt-2">
                    <button className={iconButton} type="button" aria-label={`Move ${experience.name} earlier`} disabled={index === 0} onClick={() => controls.onMove(experience.id, -1)}><ArrowUp className="size-4" aria-hidden="true" /></button>
                    <button className={iconButton} type="button" aria-label={`Move ${experience.name} later`} disabled={index === itinerary.stops.length - 1} onClick={() => controls.onMove(experience.id, 1)}><ArrowDown className="size-4" aria-hidden="true" /></button>
                    <button className={`${iconButton} px-2.5`} type="button" aria-label={`Replace ${experience.name}`} onClick={() => controls.onReplace(experience.id)}><ArrowLeftRight className="size-3.5" aria-hidden="true" /> Replace</button>
                    <button className={`${iconButton} ml-auto text-rust hover:bg-accent/10`} type="button" aria-label={`Remove ${experience.name}`} onClick={() => controls.onRemove(experience.id)}><Trash2 className="size-4" aria-hidden="true" /></button>
                  </div>
                )}
              </article>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-5 rounded-2xl border border-dashed border-line bg-canvas p-4 text-sm leading-6 text-muted">There are no stops yet. Try adjusting your preferences or add a place yourself to start the route.</p>
      )}
    </section>
  );
}

const iconButton = "inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-forest transition-colors hover:bg-forest/10 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";
