import { ExperienceCard } from "@/components/shared/experience-card";
import type { Experience } from "@/types/experience";
import { SectionHeading } from "./section-heading";

type Props = {
  eyebrow: string;
  title: string;
  detail: string;
  experiences: Experience[];
  link: { label: string; href: string };
};

export function ExperienceSection({ experiences, ...heading }: Props) {
  return (
    <section>
      <SectionHeading {...heading} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {experiences.map((experience) => <ExperienceCard experience={experience} key={experience.id} />)}
      </div>
    </section>
  );
}
