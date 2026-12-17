import { getExperiences } from "@/services/api-client";
import { BENGALURU } from "@/lib/constants";
import { distanceKm } from "@/lib/utils";
import { HomeHero } from "@/features/home/components/home-hero";
import { MoodGrid } from "@/features/home/components/mood-grid";
import { ExperienceSection } from "@/features/home/components/experience-section";
import { WeekendFeature } from "@/features/home/components/weekend-feature";
import { HomeCta, HowItWorks } from "@/features/home/components/how-it-works";

export default function HomePage() {
  const experiences = getExperiences();
  const popular = experiences.filter((item) => item.featured).slice(0, 3);
  const hiddenGems = experiences.filter((item) => item.hiddenGem && !popular.includes(item)).slice(0, 3);
  const weekend = experiences.find((item) => item.weekend && !popular.includes(item) && !hiddenGems.includes(item));
  const nearby = experiences
    .filter((item) => !popular.includes(item) && !hiddenGems.includes(item) && item !== weekend)
    .map((item) => ({ item, distance: distanceKm(BENGALURU, item.location) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3)
    .map(({ item }) => item);
  return (
    <>
      <HomeHero />
      <div className="mx-auto max-w-[1376px] space-y-13 px-5 pt-10 pb-14 sm:px-8 sm:pt-12 sm:pb-20 lg:space-y-16 lg:px-12">
        <MoodGrid />
        <ExperienceSection eyebrow="The Unplanned edit" title="Popular experiences" detail="Start with a few picks from our Bengaluru sample guide." experiences={popular} link={{ label: "Browse experiences", href: "/discover" }} />
        <ExperienceSection eyebrow="Beyond the usual stops" title="Hidden gems" detail="Quieter corners for when you’d rather take the long way." experiences={hiddenGems} link={{ label: "Find hidden gems", href: "/discover?q=hidden%20gem" }} />
        {weekend && <WeekendFeature experience={weekend} />}
        <ExperienceSection eyebrow="Close to home" title="Explore nearby" detail="Small detours around central Bengaluru." experiences={nearby} link={{ label: "Open the map", href: "/map" }} />
        <HowItWorks />
        <HomeCta />
      </div>
    </>
  );
}
