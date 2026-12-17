import { z } from "zod";
import { BENGALURU, LOCATIONS } from "@/lib/constants";
import type { Location } from "@/types/location";
import { TRAVEL_MODES, type PlannerPreferences, type TravelMode } from "@/types/itinerary";

export const MAX_PLAN_STOPS = 12;

const categories = [
  "nature", "adventure", "food", "culture", "relaxation", "art", "photography", "nightlife",
] as const;

export const travelModeLabels: Record<TravelMode, string> = {
  walking: "Walking",
  cycling: "Cycling",
  transit: "Public transit",
  car: "Car / cab",
};

export function locationKey(location: Location) {
  return `${location.city}|${location.name}`;
}

export function findStartLocation(key: string) {
  return LOCATIONS.find((location) => locationKey(location) === key);
}

export const plannerPreferencesSchema = z.object({
  startLocationId: z.string().refine((value) => !!findStartLocation(value), "Choose a starting point."),
  date: z.string().refine(isCalendarDate, "Enter a valid date."),
  startTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Enter a valid start time."),
  durationMinutes: z.number({ error: "Choose an amount of time." }).int().min(60, "Allow at least one hour.").max(720),
  budget: z.number({ error: "Enter a group budget." }).int("Enter a whole-rupee budget.").min(0, "Enter a budget of ₹0 or more.").max(1_000_000, "Enter a budget up to ₹10,00,000."),
  people: z.number({ error: "Enter the number of people." }).int("Enter a whole number.").min(1, "Enter at least one person.").max(30, "Enter up to 30 people."),
  interests: z.array(z.enum(categories)).max(categories.length),
  travelMode: z.enum(TRAVEL_MODES),
  maxDistanceKm: z.number({ error: "Enter a maximum distance." }).int("Enter a whole number of kilometres.").min(1, "Enter at least 1 km.").max(150, "Enter up to 150 km."),
});

export function dateInputValue(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function isCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function defaultPreferences(date = dateInputValue()): PlannerPreferences {
  return {
    startLocationId: locationKey(LOCATIONS[0] ?? BENGALURU),
    date,
    startTime: "10:00",
    durationMinutes: 360,
    budget: 2000,
    people: 2,
    interests: [],
    travelMode: "car",
    maxDistanceKm: 20,
  };
}

export function displayDate(date: string) {
  const value = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(value.getTime())
    ? date
    : new Intl.DateTimeFormat("en-IN", {
      weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
    }).format(value);
}

export function displayClock(minute: number) {
  const dayOffset = Math.floor(minute / 1440);
  const hour = Math.floor((minute % 1440) / 60);
  const minutes = String(minute % 60).padStart(2, "0");
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? "AM" : "PM"}${dayOffset > 0 ? ` (+${dayOffset} ${dayOffset === 1 ? "day" : "days"})` : ""}`;
}
