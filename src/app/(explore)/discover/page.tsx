import type { Metadata } from "next";
import { DiscoverPage } from "@/features/discover/components/discover-page";
import { parseDiscoverParams } from "@/features/discover/experience-search";

export const metadata: Metadata = {
  title: "Discover",
  description: "Find curated things to do around Bengaluru by location, budget, time, and mood.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const initialFilters = parseDiscoverParams(await searchParams);
  return <DiscoverPage key={JSON.stringify(initialFilters)} initialFilters={initialFilters} />;
}
