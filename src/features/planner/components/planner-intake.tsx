"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, Compass, MapPin, Sparkles, X } from "lucide-react";
import type { ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/fields";
import { categories } from "@/data/categories";
import { LOCATIONS } from "@/lib/constants";
import { formatDuration } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { TRAVEL_MODES, type PlannerPreferences } from "@/types/itinerary";
import { locationKey, plannerPreferencesSchema, travelModeLabels } from "../planner-options";

const durationOptions = [60, 120, 180, 240, 300, 360, 480, 600, 720];

export function PlannerIntake({
  initial, pending, editing, onSubmit, onCancel, onRemovePending,
}: {
  initial: PlannerPreferences;
  pending: { id: string; name: string }[];
  editing: boolean;
  onSubmit: (values: PlannerPreferences, regenerate: boolean) => void;
  onCancel: () => void;
  onRemovePending: (id: string) => void;
}) {
  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm<PlannerPreferences>({
    resolver: zodResolver(plannerPreferencesSchema),
    defaultValues: initial,
  });
  const interests = useWatch({ control, name: "interests" });
  const durations = [...new Set([...durationOptions, initial.durationMinutes])].sort((a, b) => a - b);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(16rem,1fr)]">
      <form noValidate onSubmit={handleSubmit((values, event) => {
        const submitter = (event?.nativeEvent as SubmitEvent | undefined)?.submitter;
        onSubmit(values, !editing || submitter?.getAttribute("value") === "regenerate");
      })} className="min-w-0 rounded-3xl border border-line bg-white p-5 sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-extrabold tracking-tight">{editing ? "Adjust the details" : "The starting point"}</h2>
          <p className="mt-1 text-sm leading-6 text-muted">Tell us what you have in mind. We’ll find places that fit.</p>
        </div>
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <Field id="start-location" label="Starting location" error={errors.startLocationId?.message} className="sm:col-span-2">
            <Select id="start-location" aria-invalid={!!errors.startLocationId} aria-describedby={errors.startLocationId ? "start-location-error" : undefined} {...register("startLocationId")}>
              {LOCATIONS.map((location) => <option key={locationKey(location)} value={locationKey(location)}>{location.name}{location.name === location.city ? "" : `, ${location.city}`}</option>)}
            </Select>
          </Field>
          <Field id="plan-date" label="Date" error={errors.date?.message}>
            <Input id="plan-date" className="min-w-0" type="date" aria-invalid={!!errors.date} aria-describedby={errors.date ? "plan-date-error" : undefined} {...register("date")} />
          </Field>
          <Field id="plan-time" label="Start time" error={errors.startTime?.message}>
            <Input id="plan-time" className="min-w-0" type="time" aria-invalid={!!errors.startTime} aria-describedby={errors.startTime ? "plan-time-error" : undefined} {...register("startTime")} />
          </Field>
          <Field id="plan-duration" label="Time available" error={errors.durationMinutes?.message}>
            <Select id="plan-duration" aria-invalid={!!errors.durationMinutes} aria-describedby={errors.durationMinutes ? "plan-duration-error" : undefined} {...register("durationMinutes", { valueAsNumber: true })}>
              {durations.map((value) => <option key={value} value={value}>{formatDuration(value)}</option>)}
            </Select>
          </Field>
          <Field id="plan-people" label="People" error={errors.people?.message}>
            <Input id="plan-people" type="number" min={1} max={30} aria-invalid={!!errors.people} aria-describedby={errors.people ? "plan-people-error" : undefined} {...register("people", { valueAsNumber: true })} />
          </Field>
          <Field id="plan-budget" label="Group budget (₹)" error={errors.budget?.message}>
            <Input id="plan-budget" type="number" min={0} max={1_000_000} aria-invalid={!!errors.budget} aria-describedby={errors.budget ? "plan-budget-error" : undefined} {...register("budget", { valueAsNumber: true })} />
          </Field>
          <Field id="plan-travel" label="Getting around" error={errors.travelMode?.message}>
            <Select id="plan-travel" aria-invalid={!!errors.travelMode} aria-describedby={errors.travelMode ? "plan-travel-error" : undefined} {...register("travelMode")}>
              {TRAVEL_MODES.map((mode) => <option key={mode} value={mode}>{travelModeLabels[mode]}</option>)}
            </Select>
          </Field>
          <Field id="plan-distance" label="Max distance from start (km)" error={errors.maxDistanceKm?.message}>
            <Input id="plan-distance" type="number" min={1} max={150} aria-invalid={!!errors.maxDistanceKm} aria-describedby={errors.maxDistanceKm ? "plan-distance-help plan-distance-error" : "plan-distance-help"} {...register("maxDistanceKm", { valueAsNumber: true })} />
            <p id="plan-distance-help" className="mt-1 text-xs leading-5 text-muted">Measured in a straight line from your starting point.</p>
          </Field>
        </div>
        <fieldset className="mt-6 border-t border-line pt-5">
          <legend className="sr-only">What sounds good?</legend>
          <div className="mb-3">
            <p aria-hidden="true" className="text-sm font-bold">What sounds good?</p>
            <p className="mt-1 text-xs text-muted">Pick a few interests, or leave it open to see a mix.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const checked = interests.includes(category.id);
              return (
                <button key={category.id} type="button" aria-pressed={checked} className={cn(
                  "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors",
                  checked ? "border-forest/45 bg-forest/10 text-deep" : "border-line text-muted hover:border-forest/60 hover:text-ink",
                )} onClick={() => setValue("interests", checked
                  ? interests.filter((value) => value !== category.id)
                  : [...interests, category.id], { shouldDirty: true })}>
                  {checked && <Check className="size-3.5" aria-hidden="true" />}
                  {category.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="mt-7 flex flex-wrap items-center gap-2">
          <Button type="submit">{editing ? "Update preferences" : "Generate itinerary"} <ArrowRight className="size-4" aria-hidden="true" /></Button>
          {editing && <Button variant="outline" type="submit" value="regenerate">Regenerate stops</Button>}
          {editing && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
        </div>
      </form>

      <aside className="grid gap-5">
        <div className="relative overflow-hidden rounded-3xl bg-deep p-6 text-white sm:p-8">
          <span className="absolute -top-20 -right-20 size-60 rounded-full border border-white/10" aria-hidden="true" />
          <span className="absolute -top-12 -right-12 size-60 rounded-full border border-white/10" aria-hidden="true" />
          <div className="relative">
            <span className="mb-7 grid size-11 place-items-center rounded-full bg-white/10 text-[#d3dfcc]"><Compass className="size-5" aria-hidden="true" /></span>
            <p className="text-[0.68rem] font-semibold tracking-[0.2em] text-[#d3dfcc] uppercase">Room to wander</p>
            <h2 className="mt-2 text-2xl leading-tight font-extrabold tracking-tight">A little structure, a lot of possibility.</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">We’ll line up sample places, estimate time between them, and leave the final say with you.</p>
            <div className="mt-6 flex items-start gap-2.5 border-t border-white/15 pt-5 text-xs leading-5 text-white/75">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-[#d3dfcc]" aria-hidden="true" />
              <p>Times and prices are estimates from sample data. The budget covers activities for your group, not transport.</p>
            </div>
          </div>
        </div>
        {pending.length > 0 && !editing && (
          <section className="rounded-3xl border border-line bg-forest/5 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold"><MapPin className="size-4 text-forest" aria-hidden="true" /> Already in your plan</h2>
            <p className="mt-1 text-xs leading-5 text-muted">These stops will stay in your route when you generate it.</p>
            <ul className="mt-3 flex flex-wrap gap-2 text-xs">
              {pending.map((experience) => (
                <li className="inline-flex items-center gap-1 rounded-full border border-line bg-white pl-3" key={experience.id}>
                  {experience.name}
                  <button type="button" className="grid size-9 shrink-0 place-items-center rounded-full text-forest hover:bg-forest/10" aria-label={`Remove ${experience.name}`} onClick={() => onRemovePending(experience.id)}><X className="size-3.5" aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </div>
  );
}

function Field({ id, label, error, children, className }: {
  id: string; label: string; error?: string; children: ReactNode; className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-xs text-rust" role="alert">{error}</p>}
    </div>
  );
}
