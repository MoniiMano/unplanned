import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaceDetail } from "@/features/places/components/place-detail";
import { getExperienceBySlug, getExperiences, getNearbyExperiences } from "@/services/api-client";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getExperiences().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const experience = getExperienceBySlug((await params).slug);
  return experience
    ? { title: experience.name, description: experience.description }
    : { title: "Experience not found" };
}

export default async function Page({ params }: Props) {
  const experience = getExperienceBySlug((await params).slug);
  if (!experience) notFound();

  return <PlaceDetail experience={experience} nearby={getNearbyExperiences(experience)} />;
}
