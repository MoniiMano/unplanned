"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { divIcon, type LatLngTuple, type Marker as LeafletMarker } from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip, useMap } from "react-leaflet";
import { ArrowUpRight, MapPin, Maximize } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { categories } from "@/data/categories";
import { BENGALURU } from "@/lib/constants";
import { formatBudget, formatDuration } from "@/lib/formatters";
import type { Experience } from "@/types/experience";
import type { Location } from "@/types/location";
import { mapCategories } from "../map-categories";
import { coordinateKey, defaultTileProvider, hasMapCoordinates, type MapPreviewProps } from "../map-model";
import "leaflet/dist/leaflet.css";
import styles from "./map-canvas.module.css";

const routeStyle = { color: "#a64c32", weight: 3, opacity: 0.9, dashArray: "7 8" };
const fallbackCenter = toPoint(BENGALURU);

function toPoint({ latitude, longitude }: Location): LatLngTuple {
  return [latitude, longitude];
}

function keyToPoint(key: string): LatLngTuple {
  const [latitude, longitude] = key.split(",");
  return [Number(latitude), Number(longitude)];
}

function markerSvg(shape: string, size = 17) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
}

const originIcon = divIcon({
  className: "",
  html: `<span class="${styles.origin}">${markerSvg('<circle cx="12" cy="12" r="6"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>', 15)}</span>`,
  iconSize: [27, 27],
  iconAnchor: [13, 13],
});

function ExperienceMarker({
  experience,
  active,
  onSelect,
  currentPath,
}: {
  experience: Experience;
  active: boolean;
  onSelect: (id: string) => void;
  currentPath: string;
}) {
  const { category, id, name, location } = experience;
  const href = `/places/${experience.slug}`;
  const marker = useRef<LeafletMarker>(null);
  const icon = useMemo(() => {
    const { color, shape } = mapCategories[category];
    return divIcon({
      className: active ? styles.selected : "",
      html: `<span class="${styles.pinFace}" style="--pin-tone:${color}">${markerSvg(shape)}</span>`,
      iconSize: [34, 34],
      iconAnchor: [17, 35],
      popupAnchor: [0, -37],
    });
  }, [category, active]);

  useEffect(() => {
    if (active) marker.current?.openPopup();
    else marker.current?.closePopup();
  }, [active]);

  return (
    <Marker
      ref={marker}
      position={toPoint(location)}
      title={name}
      alt={name}
      icon={icon}
      zIndexOffset={active ? 1_000 : 0}
      eventHandlers={{ click: () => onSelect(id) }}
    >
      <Popup autoPan={false} minWidth={175} maxWidth={230}>
        <div className="space-y-1 px-3.5 py-3 pr-7">
          <div className="text-[0.65rem] font-semibold tracking-widest text-forest uppercase">
            {categories.find((item) => item.id === category)?.label ?? category}
          </div>
          <h3 className="text-sm leading-snug font-extrabold text-ink">{name}</h3>
          <div className="text-xs text-muted">{location.name}</div>
          <div className="text-xs font-medium text-ink">
            {formatBudget(experience.estimatedCost)} · {formatDuration(experience.estimatedDuration)}
          </div>
          {currentPath !== href && (
            <Link href={href} className={`${styles.popupLink} mt-1 inline-flex items-center gap-1 text-xs font-bold`}>
              View experience <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          )}
        </div>
      </Popup>
    </Marker>
  );
}

function RouteStop({ stop, index }: { stop: Location; index: number }) {
  const icon = useMemo(() => divIcon({
    className: "",
    html: `<span class="${styles.waypoint}">${index + 1}</span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  }), [index]);

  return (
    <Marker
      position={toPoint(stop)}
      icon={icon}
      title={`Stop ${index + 1}: ${stop.name}`}
      alt={`Stop ${index + 1}: ${stop.name}`}
      zIndexOffset={-100}
    >
      <Tooltip direction="top" offset={[0, -10]}>{stop.name}</Tooltip>
    </Marker>
  );
}

function Viewport({ pointKeys, focusKey }: { pointKeys: string; focusKey?: string }) {
  const map = useMap();
  const points = useMemo(() => pointKeys ? pointKeys.split(";").map(keyToPoint) : [], [pointKeys]);
  const focus = useMemo(() => focusKey ? keyToPoint(focusKey) : undefined, [focusKey]);

  const fitPins = useCallback(() => {
    if (points.length > 1) {
      map.fitBounds(points, { padding: [38, 48], maxZoom: 13, animate: false });
    } else {
      map.setView(points[0] ?? fallbackCenter, points.length ? 13 : 11, { animate: false });
    }
  }, [map, points]);

  useEffect(() => {
    const container = map.getContainer();
    let needsView = true;
    function syncSize() {
      if (!container.clientWidth || !container.clientHeight) return;
      map.invalidateSize({ debounceMoveend: true });
      if (!needsView) return;
      needsView = false;
      if (focus) {
        map.setView(focus, Math.max(map.getZoom(), 12), { animate: false });
      } else {
        fitPins();
      }
    }
    syncSize();
    const resize = new ResizeObserver(syncSize);
    resize.observe(container);
    return () => resize.disconnect();
  }, [fitPins, focus, map]);

  return (
    <button
      type="button"
      title="Fit map to pins"
      aria-label="Fit map to pins"
      onClick={() => {
        map.closePopup();
        fitPins();
      }}
      className="absolute top-2.5 right-2.5 z-800 grid size-10 place-items-center rounded-xl border border-line bg-white text-forest shadow-sm transition hover:bg-canvas"
    >
      <Maximize className="size-4" aria-hidden="true" />
    </button>
  );
}

export default function MapCanvas(props: MapPreviewProps) {
  const { experiences, onSelect, origin, route, tileProvider = defaultTileProvider } = props;
  const pathname = usePathname();
  const [localSelection, setLocalSelection] = useState<string>();
  const activeId = "selectedId" in props ? props.selectedId : localSelection;
  const pins = experiences.filter((item) => hasMapCoordinates(item.location));
  const originPoint = origin && hasMapCoordinates(origin) ? origin : undefined;
  const originKey = originPoint && coordinateKey(originPoint);
  const originLabel = originPoint && `${route?.length ? "Start" : "Search near"}: ${originPoint.name}`;
  const active = pins.find((item) => item.id === activeId);
  const stopEntries = route?.flatMap((stop, index) => hasMapCoordinates(stop) ? [{ stop, index }] : []) ?? [];

  // Invalid points should not create a line between two otherwise unrelated stops.
  const segments: LatLngTuple[][] = [];
  let segment: LatLngTuple[] = [];
  for (const stop of route ?? []) {
    if (hasMapCoordinates(stop)) {
      segment.push(toPoint(stop));
    } else {
      if (segment.length > 1) segments.push(segment);
      segment = [];
    }
  }
  if (segment.length > 1) segments.push(segment);

  const pinKeys = new Set(pins.map(({ location }) => coordinateKey(location)));
  const pointKeys = [...new Set([
    ...pinKeys,
    ...stopEntries.map(({ stop }) => coordinateKey(stop)),
    ...(originKey ? [originKey] : []),
  ])].sort().join(";");

  function choose(id: string) {
    if (!("selectedId" in props)) setLocalSelection(id);
    onSelect?.(id);
  }

  return (
    <div className={`${styles.surface} relative size-full`}>
      <MapContainer
        center={fallbackCenter}
        zoom={11}
        scrollWheelZoom={false}
        trackResize={false}
        className="size-full"
      >
        <TileLayer
          key={`${tileProvider.url}:${tileProvider.maxZoom}`}
          url={tileProvider.url}
          attribution={tileProvider.attribution}
          maxZoom={tileProvider.maxZoom ?? 19}
        />
        <Viewport pointKeys={pointKeys} focusKey={active && coordinateKey(active.location)} />
        {segments.length > 0 && <Polyline positions={segments} pathOptions={routeStyle} interactive={false} />}
        {originPoint && (
          <Marker
            position={toPoint(originPoint)}
            icon={originIcon}
            title={originLabel}
            alt={originLabel}
            zIndexOffset={-200}
          >
            <Tooltip direction="top" offset={[0, -13]}>{originLabel}</Tooltip>
          </Marker>
        )}
        {stopEntries.map(({ stop, index }) => {
          const key = coordinateKey(stop);
          return key !== originKey && !pinKeys.has(key)
            ? <RouteStop key={`${index}:${key}`} stop={stop} index={index} />
            : null;
        })}
        {pins.map((experience) => (
          <ExperienceMarker
            key={experience.id}
            experience={experience}
            active={experience.id === activeId}
            onSelect={choose}
            currentPath={pathname}
          />
        ))}
      </MapContainer>
      {segments.length > 0 && (
        <div className="pointer-events-none absolute bottom-7 left-2.5 z-800 flex max-w-[calc(100%-1.25rem)] items-center gap-2 rounded-lg border border-line bg-white/95 px-2.5 py-1.5 text-[0.65rem] leading-tight font-medium text-ink shadow-sm">
          <span className="w-5 shrink-0 border-t-2 border-dashed border-rust" aria-hidden="true" />
          Straight-line itinerary · Not directions
        </div>
      )}
      {!pins.length && !stopEntries.length && !originPoint && (
        <div className="pointer-events-none absolute inset-0 z-700 grid place-items-center">
          <div className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink shadow-sm">
            <MapPin className="size-3.5 text-forest" aria-hidden="true" />
            No places to pin
          </div>
        </div>
      )}
    </div>
  );
}
