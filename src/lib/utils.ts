import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Location } from "@/types/location";

export function cn(...values: ClassValue[]) {
  return twMerge(clsx(values));
}

export function distanceKm(a: Location, b: Location) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const dLat = radians(b.latitude - a.latitude);
  const dLon = radians(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export async function shareContent(data: { title: string; text?: string; url?: string }): Promise<"shared" | "copied" | "cancelled" | "manual"> {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    }
  }
  const value = data.url ?? data.text ?? data.title;
  try {
    await navigator.clipboard.writeText(value);
    return "copied";
  } catch {
    return "manual";
  }
}
