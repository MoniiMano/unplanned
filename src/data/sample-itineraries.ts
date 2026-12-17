import type { SampleItinerary } from "@/types/itinerary";

export const sampleItineraries: SampleItinerary[] = [
  {
    id: "green-morning",
    title: "A greener kind of morning",
    description: "An early start, a little fresh air, and time to stop for something good to eat.",
    preferences: {
      startTime: "08:00", durationMinutes: 360, budget: 2400, people: 2,
      interests: ["nature", "photography", "food"], travelMode: "car", maxDistanceKm: 30,
    },
  },
  {
    id: "city-in-detail",
    title: "The city in the details",
    description: "Follow Bengaluru’s stories through its creative corners and neighbourhood favourites.",
    preferences: {
      startTime: "10:00", durationMinutes: 360, budget: 2200, people: 2,
      interests: ["culture", "art", "food"], travelMode: "transit", maxDistanceKm: 18,
    },
  },
  {
    id: "after-hours",
    title: "Out after hours",
    description: "Leave the afternoon open and see where a slow evening takes you.",
    preferences: {
      startTime: "16:00", durationMinutes: 360, budget: 3500, people: 2,
      interests: ["food", "nightlife", "relaxation"], travelMode: "car", maxDistanceKm: 15,
    },
  },
];
