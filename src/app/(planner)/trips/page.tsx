import type { Metadata } from "next";
import { Suspense } from "react";
import { TripsLoading, TripsPage } from "@/features/trips/components/trips-page";

export const metadata: Metadata = {
  title: "My trips",
  description: "Revisit saved plans and explore sample itineraries for Bengaluru.",
};

export default function TripsRoute() {
  return <Suspense fallback={<TripsLoading />}><TripsPage /></Suspense>;
}
