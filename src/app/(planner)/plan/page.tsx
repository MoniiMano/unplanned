import type { Metadata } from "next";
import { PlannerPage } from "@/features/planner/components/planner-page";

export const metadata: Metadata = {
  title: "Plan a day",
  description: "Build a personal itinerary of things to do around Bengaluru.",
};

export default function PlanRoute() {
  return <PlannerPage />;
}
