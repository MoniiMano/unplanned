import type { Location } from "./location";

export type ExperienceCategory =
  | "nature"
  | "adventure"
  | "food"
  | "culture"
  | "relaxation"
  | "art"
  | "photography"
  | "nightlife";

export type ExperienceMood =
  | "Slow & easy"
  | "Outdoorsy"
  | "Curious"
  | "Foodie"
  | "Creative"
  | "After dark";

export interface Experience {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: ExperienceCategory;
  image: string;
  gallery?: string[];
  location: Location;
  /** Estimated cost in INR per person, excluding travel. */
  estimatedCost: number;
  /** Estimated time on site in minutes, excluding travel. */
  estimatedDuration: number;
  openingHours?: string;
  bestTimeToVisit: string;
  tags: string[];
  sampleData: true;
  highlights?: string[];
  featured?: boolean;
  hiddenGem?: boolean;
  weekend?: boolean;
}

export interface ExperienceFilters {
  q: string;
  location: string;
  category: ExperienceCategory | "";
  /** Filters store the URL input; an empty string leaves a filter unset. */
  budget: string;
  distance: string;
  duration: string;
  mood: string;
}

export interface SavedExperience {
  experienceId: Experience["id"];
  /** ISO 8601 timestamp of the most recent save. */
  savedAt: string;
}
