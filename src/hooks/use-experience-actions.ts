"use client";

import { useToast } from "@/components/ui/toast";
import { usePlannerStore } from "@/store/planner-store";
import { useSavedStore } from "@/store/saved-store";

export function useExperienceActions(id: string) {
  const saved = useSavedStore((state) => state.ids.includes(id));
  const toggle = useSavedStore((state) => state.toggle);
  const addExperience = usePlannerStore((state) => state.addExperience);
  const toast = useToast();

  function toggleSaved() {
    toggle(id);
    toast(saved ? "Removed from saved places" : "Saved for later");
  }

  function addToPlan() {
    if (addExperience(id)) toast("Added to your itinerary");
    else if (usePlannerStore.getState().draft.experienceIds.includes(id)) toast("Already in your itinerary");
    else toast("Couldn’t add this place to your itinerary");
  }

  return { saved, toggleSaved, addToPlan };
}
