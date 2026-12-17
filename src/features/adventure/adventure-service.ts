import { z } from "zod";
import { categories } from "@/data/categories";
import { filterExperiences, formatMood, getOrigin, type ExperienceFilters } from "@/features/discover/experience-search";
import { formatBudget, formatDuration } from "@/lib/formatters";
import { distanceKm } from "@/lib/utils";
import { parseLimit } from "@/lib/validators";
import type { Experience } from "@/types/experience";

const limit = z.string().refine(
  (value) => value === "" || parseLimit(value) !== undefined,
  "Choose a valid limit.",
);

export const adventureSchema = z.object({
  location: z.string().trim(),
  category: z.string().refine(
    (value) => value === "" || categories.some(({ id }) => id === value),
    "Choose a valid category.",
  ),
  budget: limit,
  distance: limit,
  duration: limit,
  mood: z.string().trim(),
});

export type AdventurePreferences = z.infer<typeof adventureSchema>;

export interface AdventureResult {
  key: string;
  experience: Experience | undefined;
  count: number;
  seen: string[];
  reasons: string[];
}

export function generateRandomAdventure(
  all: Experience[],
  preferences: AdventurePreferences,
  previous?: AdventureResult,
): AdventureResult {
  const filters: ExperienceFilters = {
    ...preferences,
    q: "",
    category: categories.find(({ id }) => id === preferences.category)?.id ?? "",
  };
  const key = JSON.stringify(filters);
  const seen = previous?.key === key ? previous.seen : [];
  const options = filterExperiences(all, filters);
  const unseen = options.filter(({ id }) => !seen.includes(id));
  const restart = options.filter(({ id }) => id !== previous?.experience?.id);
  const candidates = unseen.length ? unseen : restart.length ? restart : options;
  const experience = candidates[Math.floor(Math.random() * candidates.length)];

  if (!experience) return { key, experience, count: 0, seen: [], reasons: [] };

  const origin = getOrigin(filters.location, all);
  const cost = experience.estimatedCost === 0 ? "No activity cost estimated" : `About ${formatBudget(experience.estimatedCost)} per person`;
  const reasons = [
    filters.location ? `Near ${origin.name}` : "",
    filters.category ? `${categories.find(({ id }) => id === filters.category)?.label ?? filters.category} experience` : "",
    filters.budget ? cost : "",
    filters.duration ? `${formatDuration(experience.estimatedDuration)} on site` : "",
    filters.distance ? `${Math.round(distanceKm(origin, experience.location) * 10) / 10} km from ${origin.name}` : "",
    filters.mood ? `${formatMood(filters.mood)} mood` : "",
  ].filter(Boolean);

  if (reasons.length === 0) {
    reasons.push(experience.highlights?.[0] ?? `${formatDuration(experience.estimatedDuration)} in ${experience.location.name}`);
  }

  return {
    key,
    experience,
    count: options.length,
    seen: [...(unseen.length ? seen : []), experience.id],
    reasons,
  };
}
