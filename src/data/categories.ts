import type { ExperienceCategory, ExperienceMood } from "../types/experience";

export const categories: {
  id: ExperienceCategory;
  label: string;
  description: string;
}[] = [
  { id: "nature", label: "Nature", description: "A little more green in your day." },
  { id: "adventure", label: "Adventure", description: "Early starts and a view worth the climb." },
  { id: "food", label: "Food", description: "Hot griddles, long lunches, and a second coffee." },
  { id: "culture", label: "Culture", description: "The streets and stories behind the city." },
  { id: "relaxation", label: "Relaxation", description: "Unhurried afternoons with room to linger." },
  { id: "art", label: "Art", description: "Galleries, working studios, and making things by hand." },
  { id: "photography", label: "Photography", description: "A good excuse to go looking for the light." },
  { id: "nightlife", label: "Nightlife", description: "After-dark corners, live music, and the last table outside." },
];

export const moods: ExperienceMood[] = [
  "Slow & easy",
  "Outdoorsy",
  "Curious",
  "Foodie",
  "Creative",
  "After dark",
];
