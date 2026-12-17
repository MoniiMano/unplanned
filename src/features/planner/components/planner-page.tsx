"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Compass, MapPin, Plus, Save, SlidersHorizontal, UsersRound } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";
import { useToast } from "@/components/ui/toast";
import { ShareTrip } from "@/features/trips/components/share-trip";
import { usePlannerReady, usePlannerStore } from "@/store/planner-store";
import type { PlannerPreferences } from "@/types/itinerary";
import { buildItinerary, generateItinerary, getExperience } from "../itinerary-service";
import { defaultPreferences, displayDate, MAX_PLAN_STOPS } from "../planner-options";
import { ItineraryOverview } from "./itinerary-overview";
import { PlannerIntake } from "./planner-intake";
import { StopPicker } from "./stop-picker";

export function PlannerPage() {
  const ready = usePlannerReady();
  const draft = usePlannerStore((state) => state.draft);
  const setPreferences = usePlannerStore((state) => state.setPreferences);
  const clearDraft = usePlannerStore((state) => state.clearDraft);
  const removeExperience = usePlannerStore((state) => state.removeExperience);
  const [editing, setEditing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const toast = useToast();
  const pending = draft.experienceIds.flatMap((id) => getExperience(id) ?? []);
  const showForm = !draft.preferences || editing;

  function submit(preferences: PlannerPreferences, regenerate: boolean) {
    const ids = regenerate
      ? generateItinerary(preferences, draft.preferences ? [] : draft.experienceIds).experienceIds
      : undefined;
    setPreferences(preferences, ids);
    setEditing(false);
    heading.current?.focus();
    if (ids?.length === 0) toast("No stops fit those preferences. Try adjusting your limits.");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 pb-18 sm:px-8 sm:pt-16 lg:px-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="flex items-center gap-2 text-[0.7rem] font-bold tracking-[0.2em] text-forest uppercase"><Compass className="size-4" aria-hidden="true" /> The day planner</p>
          <h1 ref={heading} tabIndex={-1} className="mt-2 text-4xl leading-[1.05] font-extrabold tracking-[-0.06em] focus:outline-none sm:text-6xl">Plan a day out<span className="text-accent">.</span></h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">A neighborhood, a free afternoon, a hunch. Turn it into a route, then make it yours.</p>
        </div>
        <ButtonLink variant="outline" href="/trips">My trips <ArrowUpRight className="size-4" aria-hidden="true" /></ButtonLink>
      </header>
      {!ready ? (
        <div className="rounded-3xl border border-line bg-white p-8 text-sm text-muted" role="status">Getting your planner ready…</div>
      ) : (
        <motion.div key={showForm ? "preferences" : "itinerary"} initial={reducedMotion ? false : { opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
          {showForm ? (
            <PlannerIntake
              initial={draft.preferences ?? defaultPreferences()}
              editing={!!draft.preferences}
              pending={pending}
              onSubmit={submit}
              onRemovePending={removeExperience}
              onCancel={() => { setEditing(false); heading.current?.focus(); }}
            />
          ) : draft.preferences && (
            <PlanEditor preferences={draft.preferences} onEdit={() => { setEditing(true); heading.current?.focus(); }}
              onReset={() => { clearDraft(); setEditing(false); heading.current?.focus(); }} />
          )}
        </motion.div>
      )}
    </div>
  );
}

function PlanEditor({ preferences, onEdit, onReset }: {
  preferences: PlannerPreferences;
  onEdit: () => void;
  onReset: () => void;
}) {
  const {
    draft, setDraftTitle, saveDraft, addExperience, replaceExperience, removeExperience, moveExperience,
  } = usePlannerStore();
  const toast = useToast();
  const [picker, setPicker] = useState<{ kind: "add" } | { kind: "replace"; id: string } | null>(null);
  const itinerary = useMemo(() => buildItinerary(preferences, draft.experienceIds), [preferences, draft.experienceIds]);
  const fallbackTitle = `A day in ${itinerary.startLocation.city}`;
  const title = draft.title.trim() || fallbackTitle;
  const canAdd = draft.experienceIds.length < MAX_PLAN_STOPS;

  function save() {
    if (saveDraft(fallbackTitle)) toast("Trip saved to My trips");
  }

  function pick(id: string) {
    if (!picker) return;
    const success = picker.kind === "replace" ? replaceExperience(picker.id, id) : addExperience(id);
    if (success) {
      toast(picker.kind === "replace" ? "Stop replaced" : "Stop added to your plan");
      setPicker(null);
    }
  }

  return (
    <div className="space-y-5">
      <section className="grid gap-4 rounded-3xl border border-line bg-white p-5 sm:p-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" aria-labelledby="plan-heading">
        <div className="min-w-0">
          <p className="text-[0.66rem] font-bold tracking-[0.18em] text-forest uppercase">A route to make your own</p>
          <h2 id="plan-heading" className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Your itinerary</h2>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4 text-forest" aria-hidden="true" />{displayDate(preferences.date)}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-forest" aria-hidden="true" />{itinerary.startLocation.name}</span>
            <span className="inline-flex items-center gap-1.5"><UsersRound className="size-4 text-forest" aria-hidden="true" />{preferences.people === 1 ? "1 person" : `${preferences.people} people`}</span>
          </div>
          <div className="mt-4 max-w-md">
            <label htmlFor="trip-name" className="mb-1.5 block text-xs font-semibold">Trip name</label>
            <Input id="trip-name" value={draft.title} placeholder={fallbackTitle} maxLength={80}
              onChange={(event) => setDraftTitle(event.target.value)} />
          </div>
        </div>
        <div className="min-w-0 lg:justify-self-end">
          <div className="flex flex-wrap gap-2">
            <Button disabled={!itinerary.stops.length} onClick={save}><Save className="size-4" aria-hidden="true" />{draft.editingTripId ? "Save changes" : "Save trip"}</Button>
            <Button variant="outline" onClick={onEdit}><SlidersHorizontal className="size-4" aria-hidden="true" /> Edit preferences</Button>
          </div>
          <div className="mt-2 flex flex-wrap items-start gap-2">
            <ShareTrip className="min-w-0 max-w-full" key={JSON.stringify([title, preferences, draft.experienceIds])} trip={{ title, preferences, experienceIds: draft.experienceIds }} />
            <Button variant="ghost" onClick={onReset}>Start a new plan</Button>
          </div>
        </div>
      </section>
      <ItineraryOverview
        itinerary={itinerary}
        actions={<Button variant="outline" disabled={!canAdd} onClick={() => setPicker({ kind: "add" })}><Plus className="size-4" aria-hidden="true" /> Add stop</Button>}
        picker={picker && <StopPicker key={picker.kind === "replace" ? picker.id : "add"}
          preferences={preferences} ids={draft.experienceIds} replaceId={picker.kind === "replace" ? picker.id : undefined}
          onPick={pick} onClose={() => setPicker(null)} />}
        controls={{
          onMove: (id, direction) => { moveExperience(id, direction); toast("Stop moved"); },
          onRemove: (id) => {
            removeExperience(id);
            if (picker?.kind === "replace" && picker.id === id) setPicker(null);
            toast("Stop removed");
          },
          onReplace: (id) => setPicker({ kind: "replace", id }),
        }}
      />
    </div>
  );
}
