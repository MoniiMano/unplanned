import type { Experience } from "@/types/experience";
import type { Location } from "@/types/location";

export interface MapTileProvider {
  /** Leaflet tile URL template, such as https://tile.openstreetmap.org/{z}/{x}/{y}.png. */
  url: string;
  /** The provider's required attribution HTML. Set this only from trusted configuration. */
  attribution: string;
  maxZoom?: number;
}

export interface MapPreviewProps {
  experiences: Experience[];
  /** Ordered itinerary stops; drawn as a schematic, not road directions. */
  route?: Location[];
  className?: string;
  selectedId?: string;
  onSelect?: (id: string) => void;
  origin?: Location;
  tileProvider?: MapTileProvider;
}

const osmAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export const defaultTileProvider: MapTileProvider = {
  url: process.env.NEXT_PUBLIC_MAP_TILE_URL?.trim() || "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION?.trim() || osmAttribution,
  maxZoom: 19,
};

export function hasMapCoordinates({ latitude, longitude }: Location) {
  return Number.isFinite(latitude) && Math.abs(latitude) <= 90
    && Number.isFinite(longitude) && Math.abs(longitude) <= 180;
}

export function coordinateKey({ latitude, longitude }: Location) {
  return `${latitude},${longitude}`;
}
