"use client";

import { useId, useState } from "react";
import { ChevronDown, MapPin, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Location } from "@/types/location";

function normalize(value: string) {
  return value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function LocationPicker({
  places,
  value,
  onChange,
}: {
  places: Location[];
  value: Location;
  onChange: (location: Location) => void;
}) {
  const id = useId();
  const listId = `${id}-locations`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(-1);
  const term = normalize(query);
  const suggestions = (term
    ? places.filter((place) => normalize(`${place.name} ${place.city}`).includes(term))
    : places).slice(0, 8);

  function choose(place: Location) {
    onChange(place);
    setOpen(false);
    setQuery("");
    setHighlighted(-1);
  }

  return (
    <div className="relative min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-ink">Search near</label>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-forest" aria-hidden="true" />
        <input
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && highlighted >= 0 ? `${listId}-${highlighted}` : undefined}
          placeholder={value.name}
          value={open ? query : value.name}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setOpen(true);
            setQuery(event.target.value);
            setHighlighted(-1);
          }}
          onBlur={() => {
            setOpen(false);
            setQuery("");
            setHighlighted(-1);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && open) {
              event.preventDefault();
              setOpen(false);
              setQuery("");
              setHighlighted(-1);
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
              if (!suggestions.length) return;
              if (event.key === "ArrowDown") {
                setHighlighted((index) => (index + 1) % suggestions.length);
              } else {
                setHighlighted((index) => index > 0 ? index - 1 : suggestions.length - 1);
              }
            } else if (event.key === "Enter" && open) {
              const next = suggestions[highlighted >= 0 ? highlighted : 0];
              if (next) {
                event.preventDefault();
                choose(next);
              }
            }
          }}
          className="h-11 w-full rounded-xl border border-line bg-white pr-8 pl-9 text-sm font-medium text-ink outline-offset-2 placeholder:text-muted"
        />
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      </div>
      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-line bg-white py-1 shadow-xl">
          <ul id={listId} role="listbox" aria-label="Suggested locations">
            {suggestions.map((place, index) => (
              <li key={`${place.name}:${place.city}`} role="presentation">
                <button
                  type="button"
                  role="option"
                  id={`${listId}-${index}`}
                  tabIndex={-1}
                  aria-selected={highlighted === index}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(place)}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-canvas",
                    highlighted === index && "bg-forest/10",
                  )}
                >
                  <MapPin className="size-4 shrink-0 text-forest" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{place.name}</span>
                    {place.name !== place.city && <span className="block text-xs text-muted">{place.city}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {!suggestions.length && (
            <p role="status" className="px-3 py-2 text-sm text-muted">No matching places in the sample catalog.</p>
          )}
        </div>
      )}
    </div>
  );
}
