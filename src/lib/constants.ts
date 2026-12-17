import type { Location } from "@/types/location";

export const BENGALURU: Location = {
  name: "Bengaluru",
  city: "Bengaluru",
  latitude: 12.9716,
  longitude: 77.5946,
};

export const LOCATIONS: Location[] = [
  BENGALURU,
  { name: "Indiranagar", city: "Bengaluru", latitude: 12.9784, longitude: 77.6408 },
  { name: "Koramangala", city: "Bengaluru", latitude: 12.9352, longitude: 77.6245 },
  { name: "Jayanagar", city: "Bengaluru", latitude: 12.9308, longitude: 77.5838 },
  { name: "Malleshwaram", city: "Bengaluru", latitude: 13.0031, longitude: 77.5643 },
  { name: "Whitefield", city: "Bengaluru", latitude: 12.9698, longitude: 77.7499 },
  { name: "Yelahanka", city: "Bengaluru", latitude: 13.1007, longitude: 77.5963 },
];
