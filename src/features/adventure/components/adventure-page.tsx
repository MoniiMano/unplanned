"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Dice5, RotateCw, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ExperienceCard } from "@/components/shared/experience-card";
import {
  BudgetOptions,
  CategoryOptions,
  DistanceOptions,
  DurationOptions,
  FilterField,
  LocationOptions,
  MoodOptions,
  selectClassName,
} from "@/features/discover/components/filter-fields";
import { EMPTY_FILTERS, getOrigin, getSearchOptions } from "@/features/discover/experience-search";
import { useExperiences } from "@/features/discover/use-experiences";
import { adventureSchema, generateRandomAdventure, type AdventurePreferences, type AdventureResult } from "../adventure-service";

const adventureFormId = "random-adventure-preferences";

const defaultPreferences: AdventurePreferences = {
  location: EMPTY_FILTERS.location,
  category: EMPTY_FILTERS.category,
  budget: EMPTY_FILTERS.budget,
  distance: EMPTY_FILTERS.distance,
  duration: EMPTY_FILTERS.duration,
  mood: EMPTY_FILTERS.mood,
};

export function AdventurePage() {
  const query = useExperiences();
  const options = useMemo(() => getSearchOptions(query.data ?? []), [query.data]);
  const [result, setResult] = useState<AdventureResult>();
  const reducedMotion = useReducedMotion();
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdventurePreferences>({
    defaultValues: defaultPreferences,
    resolver: zodResolver(adventureSchema),
  });
  const location = useWatch({ control, name: "location" });
  const originName = getOrigin(location, query.data).name;

  const onSubmit = handleSubmit((preferences) => {
    if (query.data) setResult(generateRandomAdventure(query.data, preferences, result));
  });

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pt-12 pb-18 sm:px-8 sm:pt-16 lg:px-12">
      <header className="mb-9 max-w-3xl">
        <p className="mb-4 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-rust uppercase">
          <Dice5 className="size-4" aria-hidden="true" /> Leave it to chance
        </p>
        <h1 className="text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.99] font-extrabold tracking-[-0.06em] text-ink">
          Random adventure<span className="text-forest">.</span>
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
          Tell us what works for your day. We’ll pick one local experience so you can get out the door.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.93fr)_minmax(0,1.07fr)] lg:gap-9">
        <section aria-labelledby="set-your-preferences" className="rounded-[1.65rem] border border-line bg-white/65 p-5 sm:p-7">
          <h2 id="set-your-preferences" className="text-2xl font-extrabold tracking-tight text-ink">Set your preferences</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Everything is optional. Leave a field open for more possible picks.</p>

          <form id={adventureFormId} onSubmit={onSubmit} className="mt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <FilterField label="Location">
                <select className={selectClassName} {...register("location")}>
                  <LocationOptions locations={options.locations} />
                </select>
              </FilterField>
              <FilterField label="Category">
                <select className={selectClassName} {...register("category")}>
                  <CategoryOptions />
                </select>
              </FilterField>
              <FilterField label="Budget per person">
                <select className={selectClassName} {...register("budget")}>
                  <BudgetOptions />
                </select>
              </FilterField>
              <FilterField label="Duration">
                <select className={selectClassName} {...register("duration")}>
                  <DurationOptions />
                </select>
              </FilterField>
              <FilterField label="Distance">
                <select aria-describedby="adventure-distance-hint" className={selectClassName} {...register("distance")}>
                  <DistanceOptions />
                </select>
              </FilterField>
              <FilterField label="Mood">
                <select className={selectClassName} {...register("mood")}>
                  <MoodOptions moods={options.moods} />
                </select>
              </FilterField>
            </div>
            <p id="adventure-distance-hint" className="mt-3 text-xs leading-relaxed text-muted">Straight-line distance from {originName}.</p>
            {Object.keys(errors).length > 0 && (
              <p role="alert" className="mt-3 text-sm font-medium text-rust">One or more preferences are invalid. Please check your selections.</p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={!query.data}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-deep disabled:opacity-50"
              >
                <Dice5 className="size-5" aria-hidden="true" /> Surprise me
              </button>
              <button
                type="button"
                onClick={() => {
                  reset(defaultPreferences);
                  setResult(undefined);
                }}
                className="min-h-11 text-sm font-bold text-forest underline underline-offset-4"
              >
                Reset
              </button>
            </div>
          </form>
        </section>

        <section aria-label="Your random adventure" aria-busy={query.isPending}>
          <p aria-live="polite" className="sr-only">
            {result?.experience ? `Your pick: ${result.experience.name}.` : result ? "No matching experiences." : ""}
          </p>
          {query.isPending ? (
            <div role="status" className="rounded-[1.65rem] border border-line bg-white/55 p-10 text-center text-sm text-muted">
              Finding local experiences…
            </div>
          ) : query.isError && !query.data ? (
            <div role="alert" className="rounded-[1.65rem] border border-line bg-white/65 p-9 text-center">
              <AlertCircle className="mx-auto mb-4 size-8 text-rust" aria-hidden="true" />
              <h2 className="text-2xl font-extrabold tracking-tight text-ink">We couldn’t load the experiences</h2>
              <button type="button" onClick={() => void query.refetch()} className="mt-4 text-sm font-bold text-forest underline underline-offset-4">Try again</button>
            </div>
          ) : result?.experience ? (
            <motion.div
              key={result.experience.id}
              initial={reducedMotion ? false : { opacity: 0.85, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="rounded-[1.65rem] border border-line bg-white/65 p-4 sm:p-5"
            >
              <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.15em] text-rust uppercase">
                <Sparkles className="size-4" aria-hidden="true" /> Your adventure
              </p>
              <ExperienceCard experience={result.experience} variant="list" showAdd />
              <div className="mt-4 rounded-xl bg-forest/8 p-4">
                <h2 className="text-base font-extrabold text-ink">Why this pick?</h2>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {result.reasons.map((reason) => (
                    <li key={reason} className="rounded-full bg-white px-3 py-1 text-xs leading-5 font-semibold text-forest">{reason}</li>
                  ))}
                </ul>
              </div>
              <button
                type="submit"
                form={adventureFormId}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-forest hover:border-forest"
              >
                <RotateCw className="size-4" aria-hidden="true" /> Pick another
              </button>
              {result.count === 1 && <p className="mt-2 text-xs leading-relaxed text-muted">This is the only match. Change a preference to open up more choices.</p>}
            </motion.div>
          ) : result ? (
            <div className="rounded-[1.65rem] border border-dashed border-line bg-white/55 p-9 text-center">
              <Sparkles className="mx-auto mb-4 size-8 text-rust" aria-hidden="true" />
              <h2 className="text-2xl font-extrabold tracking-tight text-ink">No adventures match</h2>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted">
                Try allowing a little more time, increasing your budget, or clearing a filter.
              </p>
            </div>
          ) : (
            <div className="relative isolate flex min-h-74 flex-col justify-end overflow-hidden rounded-[1.65rem] bg-deep p-6 text-white sm:min-h-85 sm:p-9">
              <div aria-hidden="true" className="absolute -top-10 -right-10 -z-10 size-74 rounded-full border border-white/15 bg-forest/35" />
              <div aria-hidden="true" className="absolute top-7 right-7 -z-10 size-44 rounded-full border border-white/15" />
              <div className="mb-5 grid size-15 rotate-[-8deg] place-items-center rounded-2xl bg-accent text-deep">
                <Dice5 className="size-8" aria-hidden="true" />
              </div>
              <h2 className="text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Where will you end up?</h2>
              <p className="mt-3 max-w-xs text-sm leading-6 text-white/85">Roll for an idea. If it’s not quite right, take another chance.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
