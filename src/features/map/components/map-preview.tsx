"use client";

import dynamic from "next/dynamic";
import { Map } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MapPreviewProps } from "../map-model";

export type { MapPreviewProps, MapTileProvider } from "../map-model";

const MapCanvas = dynamic(() => import("./map-canvas"), {
  ssr: false,
  loading: () => (
    <div role="status" className="grid size-full place-items-center bg-[#eeeee4]">
      <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-forest shadow-sm">
        <Map className="size-4" aria-hidden="true" />
        Loading map…
      </span>
    </div>
  ),
});

export function MapPreview({ className, ...props }: MapPreviewProps) {
  return (
    <div
      role="region"
      aria-label="Experience map"
      className={cn("relative isolate h-80 w-full overflow-hidden rounded-3xl bg-[#eeeee4]", className)}
    >
      <MapCanvas {...props} />
    </div>
  );
}
