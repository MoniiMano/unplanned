import type { Metadata } from "next";
import { Suspense } from "react";
import { TripsLoading, TripsPage } from "@/features/trips/components/trips-page";

export const metadata: Metadata = { title: "Itinerary" };

export default async function Page({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  return <Suspense fallback={<TripsLoading />}><TripsPage routeTripId={tripId} /></Suspense>;
}
