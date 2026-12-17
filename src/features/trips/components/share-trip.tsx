"use client";

import { Share2 } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";
import { useToast } from "@/components/ui/toast";
import { shareContent } from "@/lib/utils";
import type { TripPlan } from "@/types/itinerary";
import { sharedTripUrl } from "../share-service";

export function ShareTrip({ trip, className }: { trip: TripPlan & { title: string }; className?: string }) {
  const [link, setLink] = useState("");
  const panelId = useId();
  const toast = useToast();
  const valid = trip.experienceIds.length > 0;

  async function share() {
    try {
      const url = sharedTripUrl(trip, window.location.origin);
      setLink(url);
      const outcome = await shareContent({ title: trip.title, url });
      if (outcome === "shared") toast("Trip shared");
      if (outcome === "copied") toast("Trip link copied");
      if (outcome === "manual") toast("Copy the link below to share");
    } catch {
      toast("This route could not be shared");
    }
  }

  return (
    <div className={className}>
      <Button variant="outline" aria-expanded={!!link && valid} aria-controls={link && valid ? panelId : undefined} disabled={!valid} onClick={share}>
        <Share2 className="size-4" aria-hidden="true" /> Share trip
      </Button>
      {link && valid && (
        <div id={panelId} className="mt-2 max-w-full rounded-xl border border-line bg-white p-3">
          <label htmlFor={`${panelId}-url`} className="mb-1.5 block text-xs font-semibold">Shareable link</label>
          <Input id={`${panelId}-url`} className="min-w-0 text-xs" value={link} readOnly onFocus={(event) => event.target.select()} />
          <p className="mt-1 text-[0.7rem] leading-5 text-muted">Anyone with this link can open a snapshot of this route.</p>
        </div>
      )}
    </div>
  );
}
