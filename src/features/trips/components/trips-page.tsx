"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Backpack, CalendarDays, Compass, CopyPlus, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { sampleItineraries } from "@/data/sample-itineraries";
import { ItineraryOverview } from "@/features/planner/components/itinerary-overview";
import { buildItinerary, generateItinerary, getExperience } from "@/features/planner/itinerary-service";
import { defaultPreferences, displayDate } from "@/features/planner/planner-options";
import { formatBudget, formatDuration } from "@/lib/formatters";
import { usePlannerReady, usePlannerStore } from "@/store/planner-store";
import type { SampleItinerary, TripPlan } from "@/types/itinerary";
import { decodeSharedTrip } from "../share-service";
import { ShareTrip } from "./share-trip";

type TripDetails = TripPlan & { title: string };
type TripView = { kind: "saved" | "shared" | "sample"; trip: TripDetails; id?: string; description?: string; unavailableStops?: number };

function sampleTrip(sample: SampleItinerary): TripDetails {
  const preferences = { ...defaultPreferences(), ...sample.preferences };
  return { title: sample.title, preferences, experienceIds: generateItinerary(preferences).experienceIds };
}

export function TripsPage({ routeTripId }: { routeTripId?: string }) {
  const params = useSearchParams();
  const ready = usePlannerReady();
  const trips = usePlannerStore((state) => state.trips);
  const token = params.get("share");
  const tripId = routeTripId ?? params.get("trip");
  const sampleId = params.get("sample");
  const shared = useMemo(() => token !== null ? decodeSharedTrip(token) : null, [token]);
  const sample = sampleItineraries.find(({ id }) => id === sampleId);
  const saved = trips.find(({ id }) => id === tripId);

  if (!ready) return <TripsLoading />;
  if (token !== null) {
    return shared
      ? <TripDetail key={token} view={{ kind: "shared", trip: shared, unavailableStops: shared.unavailableStops }} />
      : <UnavailableTrip shared />;
  }
  if (tripId !== null) {
    return saved ? <TripDetail key={saved.id} view={{ kind: "saved", trip: saved, id: saved.id }} /> : <UnavailableTrip />;
  }
  if (sampleId !== null) {
    return sample
      ? <TripDetail key={sampleId} view={{ kind: "sample", trip: sampleTrip(sample), description: sample.description }} />
      : <UnavailableTrip />;
  }

  return (
    <div className={pageWidth}>
      <TripsHeading />
      <section aria-labelledby="saved-trips-heading" className="mb-10">
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          <h2 id="saved-trips-heading" className="text-2xl font-extrabold tracking-tight">Saved trips</h2>
          <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-xs font-semibold text-deep">{trips.length}</span>
        </div>
        {trips.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => <TripCard key={trip.id} trip={trip} href={`/trips/${encodeURIComponent(trip.id)}`} />)}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-3xl border border-dashed border-line bg-white p-6 sm:flex-row sm:items-center sm:p-8">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-forest/10 text-forest"><Backpack className="size-5" aria-hidden="true" /></span>
            <div className="grow">
              <h3 className="text-xl font-extrabold tracking-tight">Nothing packed yet.</h3>
              <p className="mt-1 text-sm leading-6 text-muted">Save a plan and it’ll be waiting right here on this device.</p>
            </div>
            <ButtonLink variant="outline" href="/plan">Open the planner <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>
          </div>
        )}
      </section>
      <section aria-labelledby="sample-trips-heading">
        <p className="text-[0.68rem] font-bold tracking-[0.18em] text-forest uppercase">A little inspiration</p>
        <h2 id="sample-trips-heading" className="mt-1 text-2xl font-extrabold tracking-tight">Sample itineraries</h2>
        <p className="mt-1 mb-4 text-sm leading-6 text-muted">See how a route comes together, then make a sample your own.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sampleItineraries.map((sample) => <TripCard key={sample.id} trip={sampleTrip(sample)} href={`/trips?sample=${sample.id}`} sample={sample} />)}
        </div>
      </section>
    </div>
  );
}

function TripDetail({ view }: { view: TripView }) {
  const { kind, trip, id, description, unavailableStops } = view;
  const router = useRouter();
  const toast = useToast();
  const reduce = useReducedMotion();
  const loadDraft = usePlannerStore((state) => state.loadDraft);
  const cloneTrip = usePlannerStore((state) => state.cloneTrip);
  const deleteTrip = usePlannerStore((state) => state.deleteTrip);
  const [confirming, setConfirming] = useState(false);
  const itinerary = buildItinerary(trip.preferences, trip.experienceIds);

  function edit() {
    loadDraft(trip, kind === "saved" ? id : undefined);
    router.push("/plan");
  }

  function clone() {
    const copy = cloneTrip(trip);
    toast(kind === "saved" ? "Trip cloned" : "Copy saved to My trips");
    router.push(`/trips/${encodeURIComponent(copy.id)}`);
  }

  function remove() {
    if (!id) return;
    deleteTrip(id);
    toast("Trip deleted");
    router.replace("/trips");
  }

  return (
    <motion.div className={pageWidth} initial={reduce ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
      <ButtonLink href="/trips" variant="ghost" className="mb-3 -ml-4"><ArrowLeft className="size-4" aria-hidden="true" /> Back to My trips</ButtonLink>
      <header className="mb-5 rounded-3xl bg-deep p-6 text-white sm:p-9">
        <p className="flex items-center gap-2 text-[0.68rem] font-bold tracking-[0.19em] text-[#d3dfcc] uppercase"><Compass className="size-4" aria-hidden="true" /> {kind === "shared" ? "Shared itinerary" : kind === "sample" ? "Sample itinerary" : "Saved itinerary"}</p>
        <h1 className="mt-2 text-3xl leading-tight font-extrabold wrap-break-word tracking-[-0.05em] sm:text-5xl">{trip.title}</h1>
        {description && <p className="mt-2 max-w-lg text-sm leading-6 text-white/75">{description}</p>}
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-white/80">
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4 text-[#d3dfcc]" aria-hidden="true" />{displayDate(trip.preferences.date)}</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-[#d3dfcc]" aria-hidden="true" />{itinerary.startLocation.name} · {itinerary.stops.length} {itinerary.stops.length === 1 ? "stop" : "stops"}</span>
        </div>
      </header>
      <div className="mb-5 flex flex-wrap items-start gap-2">
        <Button onClick={edit}><Pencil className="size-4" aria-hidden="true" />{kind === "saved" ? "Edit trip" : "Edit a copy"}</Button>
        <Button variant="outline" disabled={!itinerary.stops.length} onClick={clone}><CopyPlus className="size-4" aria-hidden="true" />{kind === "saved" ? "Clone trip" : "Save a copy"}</Button>
        <ShareTrip trip={trip} className="min-w-0 max-w-full" />
        {kind === "saved" && <Button variant="ghost" className="text-rust hover:bg-accent/10" aria-expanded={confirming}
          aria-controls={confirming ? "delete-trip-confirmation" : undefined} onClick={() => setConfirming(!confirming)}><Trash2 className="size-4" aria-hidden="true" /> Delete trip</Button>}
      </div>
      {confirming && (
        <section id="delete-trip-confirmation" aria-labelledby="delete-trip-heading" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-accent/10 p-4">
          <div><h2 id="delete-trip-heading" className="text-sm font-extrabold">Delete this saved trip?</h2><p className="mt-0.5 text-xs leading-5 text-muted">This removes the copy saved on this device.</p></div>
          <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setConfirming(false)}>Cancel</Button><Button className="bg-rust text-white hover:bg-[#803824]" onClick={remove}>Delete saved trip</Button></div>
        </section>
      )}
      {!!unavailableStops && <p className="mb-5 rounded-2xl border border-line bg-accent/10 p-4 text-sm text-rust">Some stops in this shared route are no longer in the sample catalog. The remaining stops are shown below.</p>}
      <ItineraryOverview itinerary={itinerary} />
    </motion.div>
  );
}

function TripCard({ trip, href, sample }: { trip: TripDetails; href: string; sample?: SampleItinerary }) {
  const picture = trip.experienceIds.length ? getExperience(trip.experienceIds[0])?.image : undefined;
  const { totals, stops } = buildItinerary(trip.preferences, trip.experienceIds);
  return (
    <Link href={href} className="group min-w-0 overflow-hidden rounded-3xl border border-line bg-white transition-colors hover:border-forest/55">
      <div className="relative flex h-36 items-start gap-1 overflow-hidden bg-deep p-4 text-white">
        {picture && <Image src={picture} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />}
        <span className="relative rounded-full bg-white px-2.5 py-1 text-[0.65rem] font-semibold text-deep">{sample ? "Sample itinerary" : `${trip.experienceIds.length} ${trip.experienceIds.length === 1 ? "stop" : "stops"}`}</span>
      </div>
      <div className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <h3 className="text-lg font-extrabold wrap-break-word tracking-tight group-hover:underline">{trip.title}</h3>
          <p className="mt-1 text-xs leading-5 text-muted">{sample?.description ?? displayDate(trip.preferences.date)}</p>
          {!!stops.length && <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">{stops.map(({ experience }) => experience.location.name).join(" → ")}</p>}
          <p className="mt-2 text-xs font-semibold text-forest">~{formatBudget(totals.groupCost)} group cost · ~{formatDuration(totals.durationMinutes)}</p>
        </div>
        <ArrowUpRight className="mt-1 size-4 shrink-0 text-forest" aria-hidden="true" />
      </div>
    </Link>
  );
}

function TripsHeading() {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="flex items-center gap-2 text-[0.7rem] font-bold tracking-[0.2em] text-forest uppercase"><Backpack className="size-4" aria-hidden="true" /> Take the long way</p>
        <h1 className="mt-2 text-4xl leading-[1.05] font-extrabold tracking-[-0.06em] sm:text-6xl">My trips<span className="text-accent">.</span></h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">The days you’ve mapped out, and a few ideas for the next one.</p>
      </div>
      <ButtonLink href="/plan"><Plus className="size-4" aria-hidden="true" /> Plan a day</ButtonLink>
    </header>
  );
}

export function TripsLoading() {
  return (
    <div className={pageWidth}>
      <TripsHeading />
      <div role="status" className="rounded-3xl border border-line bg-white p-8 text-sm text-muted">Getting your trips ready…</div>
    </div>
  );
}

function UnavailableTrip({ shared = false }: { shared?: boolean }) {
  return (
    <div className={pageWidth}>
      <ButtonLink href="/trips" variant="ghost" className="mb-3 -ml-4"><ArrowLeft className="size-4" aria-hidden="true" /> Back to My trips</ButtonLink>
      <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight">{shared ? "This link couldn’t be opened." : "This trip couldn’t be found."}</h1>
        <p className="mt-2 text-sm leading-6 text-muted">{shared ? "Check that you have the full trip link, or ask for a new one." : "Saved trips are stored on the device where they were created. To open one elsewhere, use its share link."}</p>
      </div>
    </div>
  );
}

const pageWidth = "mx-auto max-w-7xl px-4 pt-12 pb-18 sm:px-8 sm:pt-16 lg:px-12";
