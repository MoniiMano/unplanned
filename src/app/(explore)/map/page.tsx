import type { Metadata } from "next";
import { experiences } from "@/data/experiences";
import { MapExplorer } from "@/features/map/components/map-explorer";

export const metadata: Metadata = {
  title: "Map",
  description: "Find nearby experiences on a map of Bengaluru and beyond. Filter by location, distance, and category.",
};

export default function Page() {
  return <MapExplorer experiences={experiences} />;
}
