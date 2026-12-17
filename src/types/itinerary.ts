import type { Experience, ExperienceCategory } from "@/types/experience";
import type { Location } from "@/types/location";

export const TRAVEL_MODES = ["walking", "cycling", "transit", "car"] as const;
export type TravelMode = (typeof TRAVEL_MODES)[number];

export interface PlannerPreferences {
  startLocationId: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  budget: number;
  people: number;
  interests: ExperienceCategory[];
  travelMode: TravelMode;
  maxDistanceKm: number;
}

export interface PlanDraft {
  preferences: PlannerPreferences | null;
  experienceIds: string[];
  editingTripId: string | null;
  title: string;
}

export interface TripPlan {
  preferences: PlannerPreferences;
  experienceIds: string[];
}

export interface SavedTrip extends TripPlan {
  id: string;
  title: string;
  updatedAt: string;
}

export interface SampleItinerary {
  id: string;
  title: string;
  description: string;
  preferences: Omit<PlannerPreferences, "startLocationId" | "date">;
}

export interface TravelEstimate {
  distanceKm: number;
  minutes: number;
}

export interface ItineraryStop {
  experience: Experience;
  travel: TravelEstimate;
  distanceFromStartKm: number;
  arrivalMinute: number;
  departureMinute: number;
  groupCost: number;
}

export interface ItineraryTotals {
  activityMinutes: number;
  travelMinutes: number;
  durationMinutes: number;
  groupCost: number;
  travelDistanceKm: number;
}

export interface Itinerary {
  preferences: PlannerPreferences;
  startLocation: Location;
  stops: ItineraryStop[];
  route: Location[];
  totals: ItineraryTotals;
}
