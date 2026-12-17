"use client";

import { Heart, Plus } from "lucide-react";
import { useExperienceActions } from "@/hooks/use-experience-actions";
import { cn } from "@/lib/utils";

export function PlaceActions({ id }: { id: string }) {
  const { saved, toggleSaved, addToPlan } = useExperienceActions(id);

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
      <button
        type="button"
        onClick={addToPlan}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-deep"
      >
        <Plus className="size-4" aria-hidden="true" /> Add to plan
      </button>
      <button
        type="button"
        aria-pressed={saved}
        onClick={toggleSaved}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-forest transition-colors hover:border-forest"
      >
        <Heart className={cn("size-4", saved && "fill-rust text-rust")} aria-hidden="true" />
        {saved ? "Unsave experience" : "Save experience"}
      </button>
    </div>
  );
}
