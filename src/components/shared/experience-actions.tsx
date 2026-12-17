"use client";

import { Heart, Plus } from "lucide-react";
import { useExperienceActions } from "@/hooks/use-experience-actions";
import { cn } from "@/lib/utils";

export function ExperienceSave({ id, name, className }: { id: string; name: string; className?: string }) {
  const { saved, toggleSaved } = useExperienceActions(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      onClick={toggleSaved}
      className={cn("grid size-10 place-items-center rounded-full bg-white text-ink shadow-sm transition-colors hover:bg-[#fae9e1]", className)}
    >
      <Heart className={cn("size-[18px]", saved && "fill-rust text-rust")} aria-hidden="true" />
    </button>
  );
}

export function ExperienceAdd({ id }: { id: string }) {
  const { addToPlan } = useExperienceActions(id);
  return (
    <button type="button" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-forest/10 px-3 text-xs font-bold text-deep hover:bg-forest/20" onClick={addToPlan}>
      <Plus className="size-4" aria-hidden="true" /> Add to plan
    </button>
  );
}
