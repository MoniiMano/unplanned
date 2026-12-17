import { experiences } from "@/data/experiences";
import { distanceKm } from "@/lib/utils";
import { useSavedStore } from "@/store/saved-store";
import type { Experience } from "@/types/experience";

// Local catalog adapter. Feature queries can swap in an asynchronous API without changing the domain models.
export function getExperiences(): Experience[] {
  return experiences;
}

export function getExperienceBySlug(slug: string): Experience | undefined {
  return experiences.find((experience) => experience.slug === slug);
}

export function getNearbyExperiences(experience: Experience, limit = 3): Experience[] {
  return experiences
    .filter((item) => item.id !== experience.id)
    .map((item) => ({ item, distance: distanceKm(experience.location, item.location) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map(({ item }) => item);
}

export function getSavedExperiences(ids: readonly string[]): Experience[] {
  return ids.flatMap((id) => {
    const experience = experiences.find((item) => item.id === id);
    return experience ? [experience] : [];
  });
}

export function saveExperience(id: string) {
  if (experiences.some((item) => item.id === id)) useSavedStore.getState().save(id);
}
