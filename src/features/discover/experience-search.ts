import { categories, moods } from "@/data/categories";
import { BENGALURU, LOCATIONS } from "@/lib/constants";
import { distanceKm } from "@/lib/utils";
import { parseLimit } from "@/lib/validators";
import type { Experience, ExperienceFilters } from "@/types/experience";
import type { Location } from "@/types/location";

export type DiscoverSort = "recommended" | "nearest" | "cost" | "duration";
export type { ExperienceFilters } from "@/types/experience";

export const EMPTY_FILTERS: ExperienceFilters = {
  q: "",
  location: "",
  category: "",
  budget: "",
  distance: "",
  duration: "",
  mood: "",
};

const normalize = (value: string) => value.trim().toLocaleLowerCase("en-IN");

export function parseDiscoverParams(
  params: Record<string, string | string[] | undefined>,
): ExperienceFilters {
  const read = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  };
  const limit = (key: string) => {
    const value = read(key);
    return parseLimit(value) === undefined ? "" : value;
  };

  const category = categories.find(({ id }) => id === normalize(read("category")))?.id;

  return {
    q: read("q"),
    location: read("location"),
    category: category ?? "",
    budget: limit("budget"),
    distance: limit("distance"),
    duration: limit("duration"),
    mood: normalize(read("mood")),
  };
}

export function getOrigin(location: string, all: Experience[] = []): Location {
  const name = normalize(location);
  return (
    LOCATIONS.find((item) => normalize(item.name) === name) ??
    all.find((item) => normalize(item.location.name) === name)?.location ??
    all.find((item) => normalize(item.location.city) === name)?.location ??
    BENGALURU
  );
}

export function searchExperiences(experiences: Experience[], query: string): Experience[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return experiences;

  return experiences.filter((experience) => {
    const text = normalize(
      [
        experience.name,
        experience.description,
        experience.location.name,
        experience.location.city,
        experience.category,
        experience.featured ? "Featured popular" : "",
        experience.hiddenGem ? "Hidden gem" : "",
        experience.weekend ? "Weekend" : "",
        ...experience.tags,
        ...(experience.highlights ?? []),
      ].join(" "),
    );
    return terms.every((term) => text.includes(term));
  });
}

export function filterExperiences(
  experiences: Experience[],
  filters: ExperienceFilters,
  sort: DiscoverSort = "recommended",
): Experience[] {
  const location = normalize(filters.location);
  const mood = normalize(filters.mood);
  const budget = parseLimit(filters.budget);
  const distance = parseLimit(filters.distance);
  const duration = parseLimit(filters.duration);
  const origin = getOrigin(filters.location, experiences);
  const result = searchExperiences(experiences, filters.q).filter((experience) => {
    if (
      location &&
      location !== normalize(BENGALURU.name) &&
      !(distance !== undefined && location === normalize(origin.name)) &&
      location !== normalize(experience.location.name) &&
      location !== normalize(experience.location.city)
    ) return false;
    if (filters.category && filters.category !== experience.category) return false;
    if (mood && !experience.tags.some((tag) => normalize(tag) === mood)) return false;
    if (budget !== undefined && experience.estimatedCost > budget) return false;
    if (duration !== undefined && experience.estimatedDuration > duration) return false;
    if (distance !== undefined && distanceKm(origin, experience.location) > distance) return false;
    return true;
  });

  switch (sort) {
    case "nearest":
      return result.sort((a, b) => distanceKm(origin, a.location) - distanceKm(origin, b.location));
    case "cost":
      return result.sort((a, b) => a.estimatedCost - b.estimatedCost);
    case "duration":
      return result.sort((a, b) => a.estimatedDuration - b.estimatedDuration);
    default:
      return result;
  }
}

export function getSearchOptions(experiences: Experience[]) {
  const locations = new Map(LOCATIONS.map((location) => [normalize(location.name), location.name]));
  for (const { location } of experiences) {
    for (const label of [location.name, location.city]) {
      const key = normalize(label);
      if (!locations.has(key)) locations.set(key, label);
    }
  }
  const tags = new Set(experiences.flatMap(({ tags }) => tags.map(normalize)).filter(Boolean));
  const known = moods.map(normalize).filter((mood) => tags.delete(mood));

  return {
    locations: [...locations.values()].sort((a, b) => a.localeCompare(b)),
    moods: [...known, ...[...tags].sort((a, b) => a.localeCompare(b))],
  };
}

export function formatMood(mood: string) {
  return moods.find((known) => normalize(known) === normalize(mood)) ??
    mood.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
