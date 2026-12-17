import { z } from "zod";
import { normalizeExperienceIds } from "@/features/planner/itinerary-service";
import { MAX_PLAN_STOPS, plannerPreferencesSchema } from "@/features/planner/planner-options";
import type { TripPlan } from "@/types/itinerary";

type ShareableTrip = TripPlan & { title: string };

const envelopeSchema = z.object({
  v: z.literal(1),
  title: z.string().trim().min(1).max(80),
  plan: plannerPreferencesSchema,
  stops: z.array(z.string().min(1).max(120)).min(1).max(MAX_PLAN_STOPS),
});

export function encodeSharedTrip(trip: ShareableTrip) {
  const envelope = envelopeSchema.parse({ v: 1, title: trip.title, plan: trip.preferences, stops: trip.experienceIds });
  const bytes = new TextEncoder().encode(JSON.stringify(envelope));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeSharedTrip(token: string): (ShareableTrip & { unavailableStops: number }) | null {
  if (token.length > 5000 || !/^[A-Za-z0-9_-]+$/.test(token)) return null;
  try {
    const bytes = Uint8Array.from(atob(token.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0));
    const decoded = envelopeSchema.safeParse(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
    if (!decoded.success) return null;
    const { title, plan: preferences, stops } = decoded.data;
    const experienceIds = normalizeExperienceIds(stops);
    if (!experienceIds.length) return null;
    return { title, preferences, experienceIds, unavailableStops: new Set(stops).size - experienceIds.length };
  } catch {
    return null;
  }
}

export function sharedTripUrl(trip: ShareableTrip, origin: string) {
  const url = new URL("/trips/shared", origin);
  url.searchParams.set("share", encodeSharedTrip(trip));
  return url.href;
}
