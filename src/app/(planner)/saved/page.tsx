import type { Metadata } from "next";
import { SavedPage } from "@/features/saved/components/saved-page";

export const metadata: Metadata = {
  title: "Saved places",
  description: "Find the experiences you’ve saved and add them to your itinerary.",
};

export default function Page() {
  return <SavedPage />;
}
