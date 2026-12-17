import { experiences } from "@/data/experiences";
import { BENGALURU } from "@/lib/constants";
import { distanceKm } from "@/lib/utils";
import type { Experience } from "@/types/experience";
import type {
  Itinerary, ItineraryStop, PlannerPreferences, TravelEstimate, TravelMode,
} from "@/types/itinerary";
import type { Location } from "@/types/location";
import { findStartLocation, MAX_PLAN_STOPS } from "./planner-options";

const experienceById = new Map(experiences.map((experience) => [experience.id, experience]));

const travelProfiles: Record<TravelMode, { speedKph: number; detour: number; overhead: number }> = {
  walking: { speedKph: 4.5, detour: 1.15, overhead: 0 },
  cycling: { speedKph: 13, detour: 1.2, overhead: 2 },
  transit: { speedKph: 20, detour: 1.35, overhead: 10 },
  car: { speedKph: 25, detour: 1.3, overhead: 5 },
};

export function getExperience(id: string) {
  return experienceById.get(id);
}

export function normalizeExperienceIds(ids: readonly string[]) {
  return [...new Set(ids)].filter((id) => experienceById.has(id)).slice(0, MAX_PLAN_STOPS);
}

export function estimateTravel(from: Location, to: Location, mode: TravelMode): TravelEstimate {
  const direct = distanceKm(from, to);
  if (direct < 0.05) return { distanceKm: 0, minutes: 0 };
  const { speedKph, detour, overhead } = travelProfiles[mode];
  const distance = direct * detour;
  return { distanceKm: distance, minutes: Math.ceil(distance / speedKph * 60 + overhead) };
}

function startMinute(startTime: string) {
  const [hours, minutes] = startTime.split(":").map(Number);
  return hours * 60 + minutes;
}

function makeStop(experience: Experience, preferences: PlannerPreferences, origin: Location, from: Location, time: number): ItineraryStop {
  const travel = estimateTravel(from, experience.location, preferences.travelMode);
  const arrivalMinute = time + travel.minutes;
  return {
    experience,
    travel,
    distanceFromStartKm: distanceKm(origin, experience.location),
    arrivalMinute,
    departureMinute: arrivalMinute + experience.estimatedDuration,
    groupCost: experience.estimatedCost * preferences.people,
  };
}

export function buildItinerary(preferences: PlannerPreferences, experienceIds: readonly string[]): Itinerary {
  const startLocation = findStartLocation(preferences.startLocationId) ?? BENGALURU;
  const route = [startLocation];
  const stops: ItineraryStop[] = [];
  const totals = { activityMinutes: 0, travelMinutes: 0, durationMinutes: 0, groupCost: 0, travelDistanceKm: 0 };
  let time = startMinute(preferences.startTime);
  for (const id of normalizeExperienceIds(experienceIds)) {
    const experience = experienceById.get(id);
    if (!experience) continue;
    const stop = makeStop(experience, preferences, startLocation, route[route.length - 1], time);
    stops.push(stop);
    route.push(experience.location);
    time = stop.departureMinute;
    totals.activityMinutes += experience.estimatedDuration;
    totals.travelMinutes += stop.travel.minutes;
    totals.durationMinutes += experience.estimatedDuration + stop.travel.minutes;
    totals.groupCost += stop.groupCost;
    totals.travelDistanceKm += stop.travel.distanceKm;
  }
  return { preferences, startLocation, stops, route, totals };
}

function preferredTimeBonus(experience: Experience, minute: number, startDay: number) {
  const label = experience.bestTimeToVisit.toLowerCase();
  const hour = (minute % 1440) / 60;
  const day = (startDay + Math.floor(minute / 1440)) % 7;
  const weekend = day === 0 || day === 6;
  const timeMatches = (
    (/\b(morning|sunrise|dawn)\b/.test(label) && hour >= 5 && hour < 12)
    || (/\b(afternoon|midday)\b/.test(label) && hour >= 12 && hour < 17)
    || (/\b(evening|sunset)\b/.test(label) && hour >= 16 && hour < 21)
    || (/\b(night|late)\b/.test(label) && (hour >= 19 || hour < 5))
  );
  const dayMatches = /\bweekends?\b/.test(label) ? weekend : /\bweekdays?\b/.test(label) && !weekend;
  return (timeMatches ? 12 : 0) + (dayMatches ? 4 : 0);
}

function scoreStop(stop: ItineraryStop, preferences: PlannerPreferences, usedCategories: ReadonlySet<Experience["category"]>, remainingBudget: number, startDay: number) {
  const { experience } = stop;
  return (
    (preferences.interests.includes(experience.category) ? 42 : 0)
    + (usedCategories.has(experience.category) ? 0 : 13)
    + preferredTimeBonus(experience, stop.arrivalMinute, startDay)
    + Math.max(0, 20 - stop.travel.minutes * 0.55)
    + 8 * Math.max(0, 1 - stop.groupCost / Math.max(remainingBudget, 1))
    + Math.min(experience.estimatedDuration / 20, 6)
  );
}

function rankStops(
  preferences: PlannerPreferences,
  current: Itinerary,
  from: Location,
  time: number,
  excluded: ReadonlySet<string>,
) {
  const usedCategories = new Set(current.stops.map(({ experience }) => experience.category));
  const remainingBudget = preferences.budget - current.totals.groupCost;
  const startDay = new Date(`${preferences.date}T00:00:00Z`).getUTCDay();
  return experiences
    .filter((experience) => !excluded.has(experience.id))
    .map((experience) => {
      const stop = makeStop(experience, preferences, current.startLocation, from, time);
      return { stop, score: scoreStop(stop, preferences, usedCategories, remainingBudget, startDay) };
    })
    .sort((a, b) => b.score - a.score
      || (a.stop.experience.id < b.stop.experience.id ? -1 : a.stop.experience.id > b.stop.experience.id ? 1 : 0))
    .map(({ stop }) => stop);
}

export function generateItinerary(preferences: PlannerPreferences, pinnedIds: readonly string[] = []): TripDraftResult {
  const ids = normalizeExperienceIds(pinnedIds);
  const finish = startMinute(preferences.startTime) + preferences.durationMinutes;
  // Fit stops greedily against the remaining budget, including travel time into each stop.
  while (ids.length < MAX_PLAN_STOPS) {
    const current = buildItinerary(preferences, ids);
    const previous = current.stops.at(-1);
    const next = rankStops(
      preferences, current, previous?.experience.location ?? current.startLocation,
      previous?.departureMinute ?? startMinute(preferences.startTime), new Set(ids),
    ).find((stop) =>
      stop.distanceFromStartKm <= preferences.maxDistanceKm
      && stop.departureMinute <= finish
      && current.totals.groupCost + stop.groupCost <= preferences.budget
    );
    if (!next) return { experienceIds: ids, itinerary: current };
    ids.push(next.experience.id);
  }
  return { experienceIds: ids, itinerary: buildItinerary(preferences, ids) };
}

interface TripDraftResult {
  experienceIds: string[];
  itinerary: Itinerary;
}

export function suggestStops(
  preferences: PlannerPreferences,
  experienceIds: readonly string[],
  replaceId?: string,
) {
  const replaceIndex = replaceId ? experienceIds.indexOf(replaceId) : -1;
  const preceding = replaceIndex >= 0 ? experienceIds.slice(0, replaceIndex) : experienceIds;
  const current = buildItinerary(preferences, preceding);
  const previous = current.stops.at(-1);
  return rankStops(
    preferences, current, previous?.experience.location ?? current.startLocation,
    previous?.departureMinute ?? startMinute(preferences.startTime), new Set(experienceIds),
  );
}

export function itineraryNotes(itinerary: Itinerary) {
  const { totals, preferences, stops } = itinerary;
  const notes: string[] = [];
  if (totals.groupCost > preferences.budget) notes.push("This route is over your group budget.");
  if (totals.durationMinutes > preferences.durationMinutes) notes.push("This route is longer than your available time.");
  if (stops.some((stop) => stop.distanceFromStartKm > preferences.maxDistanceKm)) {
    notes.push("At least one stop is beyond your chosen distance from the start.");
  }
  return notes;
}
