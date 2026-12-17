import type { Metadata } from "next";
import { AdventurePage } from "@/features/adventure/components/adventure-page";

export const metadata: Metadata = {
  title: "Random adventure",
  description: "Get a random experience that fits your day, budget, and mood.",
};

export default function Page() {
  return <AdventurePage />;
}
