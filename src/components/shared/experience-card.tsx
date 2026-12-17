import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { categories } from "@/data/categories";
import { cn } from "@/lib/utils";
import type { Experience } from "@/types/experience";
import { Badge } from "@/components/ui/badge";
import { DurationIndicator, BudgetIndicator } from "./experience-meta";
import { ExperienceAdd, ExperienceSave } from "./experience-actions";

type Props = { experience: Experience; variant?: "grid" | "list"; showAdd?: boolean };

export function ExperienceCard({ experience, variant = "grid", showAdd = false }: Props) {
  const list = variant === "list";
  const href = `/places/${experience.slug}`;
  const category = categories.find(({ id }) => id === experience.category)?.label ?? experience.category;
  return (
    <article className={cn("group relative min-w-0 overflow-hidden rounded-[1.25rem] border border-line bg-white transition-colors hover:border-forest/50", list && "sm:grid sm:grid-cols-[minmax(11rem,1fr)_2fr]")}>
      <div className={cn("relative isolate aspect-[1.58] overflow-hidden bg-[#dfdfd0]", list && "sm:aspect-auto sm:min-h-42")}>
        <Link href={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <Image
            src={experience.image}
            alt=""
            fill
            sizes={list ? "(max-width: 640px) 100vw, 320px" : "(max-width: 639px) 100vw, (max-width: 1023px) 46vw, 390px"}
            className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
          />
        </Link>
        <Badge className="pointer-events-none absolute top-3 left-3 bg-white/95">{category}</Badge>
        <ExperienceSave id={experience.id} name={experience.name} className="absolute top-3 right-3" />
      </div>
      <div className="grid gap-3 p-4 sm:p-[1.125rem]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[1.05rem] leading-snug font-extrabold tracking-[-.025em]">
              <Link href={href} className="rounded-sm hover:text-forest">{experience.name}</Link>
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs leading-5 text-muted">
              <MapPin className="size-3.5 shrink-0 text-forest" aria-hidden="true" />{experience.location.name}
            </p>
          </div>
          <Link href={href} tabIndex={-1} aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-canvas text-forest transition-colors group-hover:bg-forest group-hover:text-white"><ArrowUpRight className="size-4" /></Link>
        </div>
        {list && <p className="line-clamp-2 text-sm leading-6 text-muted">{experience.description}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-ink">
            <BudgetIndicator amount={experience.estimatedCost} />
            <DurationIndicator minutes={experience.estimatedDuration} />
          </div>
          {showAdd && <ExperienceAdd id={experience.id} />}
        </div>
      </div>
    </article>
  );
}
