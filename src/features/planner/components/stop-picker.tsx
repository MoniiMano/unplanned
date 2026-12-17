"use client";

import { Plus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { SearchInput } from "@/components/ui/fields";
import { formatBudget, formatDuration } from "@/lib/formatters";
import type { PlannerPreferences } from "@/types/itinerary";
import { getExperience, suggestStops } from "../itinerary-service";

export function StopPicker({ preferences, ids, replaceId, onPick, onClose }: {
  preferences: PlannerPreferences;
  ids: string[];
  replaceId?: string;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const suggestions = useMemo(() => suggestStops(preferences, ids, replaceId), [preferences, ids, replaceId]);
  const needle = query.trim().toLowerCase();
  const matching = suggestions.filter(({ experience }) =>
    `${experience.name} ${experience.category} ${experience.location.name} ${experience.tags.join(" ")}`.toLowerCase().includes(needle),
  );
  const visible = matching.slice(0, needle ? 15 : 6);

  useEffect(() => { field.current?.focus(); }, []);

  return (
    <div className="mt-4 rounded-2xl border border-forest/20 bg-forest/5 p-3 sm:p-4" onKeyDown={(event) => {
      if (event.key === "Escape") onClose();
    }}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-extrabold">{replaceId ? `Replace ${getExperience(replaceId)?.name ?? "stop"}` : "Add a new stop"}</h3>
          <p className="mt-1 text-xs leading-5 text-muted">Browse sample places. You can choose a stop even if it takes your plan over its limits.</p>
        </div>
        <button type="button" className="grid size-10 shrink-0 place-items-center rounded-xl text-forest hover:bg-forest/10" onClick={onClose} aria-label="Close stop picker"><X className="size-4" aria-hidden="true" /></button>
      </div>
      <div className="mt-3">
        <SearchInput ref={field} aria-label="Find a stop" placeholder="Find a stop by name, interest, or area" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      {visible.length > 0 ? (
        <ul className="mt-2 grid max-h-80 gap-1.5 overflow-auto">
          {visible.map(({ experience, groupCost, distanceFromStartKm }) => (
            <li key={experience.id}>
              <button type="button" className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-3 py-2 text-left hover:border-forest/40 hover:bg-forest/5" onClick={() => onPick(experience.id)}
                aria-label={`${replaceId ? "Choose" : "Add"} ${experience.name}`}>
                <span>
                  <span className="block text-sm font-bold">{experience.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">{formatDuration(experience.estimatedDuration)} · {formatBudget(groupCost)} group estimate · {distanceFromStartKm.toFixed(1)} km from start</span>
                </span>
                <Plus className="size-4 shrink-0 text-forest" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 rounded-xl bg-white p-3 text-sm text-muted">{needle ? "No stops match this search." : "All sample stops are already in your route."}</p>}
      {matching.length > visible.length && <p className="mt-2 text-xs text-muted">Showing {visible.length} of {matching.length}. Search to narrow the list.</p>}
    </div>
  );
}
