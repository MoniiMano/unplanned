"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getExperience, normalizeExperienceIds } from "@/features/planner/itinerary-service";
import { MAX_PLAN_STOPS } from "@/features/planner/planner-options";
import type { PlanDraft, PlannerPreferences, SavedTrip, TripPlan } from "@/types/itinerary";

type TripDetails = TripPlan & { title: string };

interface PlannerState {
  draft: PlanDraft;
  trips: SavedTrip[];
  addExperience: (id: string) => boolean;
  removeExperience: (id: string) => void;
  moveExperience: (id: string, direction: -1 | 1) => void;
  replaceExperience: (previousId: string, nextId: string) => boolean;
  setPreferences: (preferences: PlannerPreferences, ids?: readonly string[]) => void;
  setDraftTitle: (title: string) => void;
  loadDraft: (plan: TripDetails, editingTripId?: string) => void;
  clearDraft: () => void;
  saveDraft: (fallbackTitle: string) => SavedTrip | null;
  cloneTrip: (plan: TripDetails) => SavedTrip;
  deleteTrip: (id: string) => void;
}

const emptyDraft: PlanDraft = { preferences: null, experienceIds: [], editingTripId: null, title: "" };

function createTripId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const usePlannerStore = create<PlannerState>()(persist((set, get) => ({
  draft: emptyDraft,
  trips: [],
  addExperience: (id) => {
    const { draft } = get();
    if (!getExperience(id) || draft.experienceIds.includes(id) || draft.experienceIds.length >= MAX_PLAN_STOPS) return false;
    set({ draft: { ...draft, experienceIds: [...draft.experienceIds, id] } });
    return true;
  },
  removeExperience: (id) => set(({ draft }) => ({
    draft: { ...draft, experienceIds: draft.experienceIds.filter((entry) => entry !== id) },
  })),
  moveExperience: (id, direction) => set(({ draft }) => {
    const index = draft.experienceIds.indexOf(id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= draft.experienceIds.length) return { draft };
    const experienceIds = [...draft.experienceIds];
    [experienceIds[index], experienceIds[target]] = [experienceIds[target], experienceIds[index]];
    return { draft: { ...draft, experienceIds } };
  }),
  replaceExperience: (previousId, nextId) => {
    const { draft } = get();
    if (!draft.experienceIds.includes(previousId) || draft.experienceIds.includes(nextId) || !getExperience(nextId)) return false;
    set({ draft: { ...draft, experienceIds: draft.experienceIds.map((id) => id === previousId ? nextId : id) } });
    return true;
  },
  setPreferences: (preferences, ids) => set(({ draft }) => ({
    draft: { ...draft, preferences, experienceIds: ids === undefined ? draft.experienceIds : normalizeExperienceIds(ids) },
  })),
  setDraftTitle: (title) => set(({ draft }) => ({ draft: { ...draft, title: title.slice(0, 80) } })),
  loadDraft: (plan, editingTripId) => set({
    draft: {
      preferences: plan.preferences,
      experienceIds: normalizeExperienceIds(plan.experienceIds),
      editingTripId: editingTripId ?? null,
      title: plan.title,
    },
  }),
  clearDraft: () => set({ draft: emptyDraft }),
  saveDraft: (fallbackTitle) => {
    const { draft, trips } = get();
    if (!draft.preferences || !draft.experienceIds.length) return null;
    const trip = {
      id: draft.editingTripId ?? createTripId(),
      title: draft.title.trim() || fallbackTitle,
      preferences: draft.preferences,
      experienceIds: [...draft.experienceIds],
      updatedAt: new Date().toISOString(),
    };
    set({
      trips: [trip, ...trips.filter(({ id }) => id !== trip.id)],
      draft: { ...draft, editingTripId: trip.id, title: trip.title },
    });
    return trip;
  },
  cloneTrip: (plan) => {
    const trip = {
      id: createTripId(),
      title: `${plan.title.slice(0, 73)} (copy)`,
      preferences: plan.preferences,
      experienceIds: normalizeExperienceIds(plan.experienceIds),
      updatedAt: new Date().toISOString(),
    };
    set(({ trips }) => ({ trips: [trip, ...trips] }));
    return trip;
  },
  deleteTrip: (id) => set(({ trips, draft }) => ({
    trips: trips.filter((trip) => trip.id !== id),
    draft: draft.editingTripId === id ? { ...draft, editingTripId: null } : draft,
  })),
}), {
  name: "unplanned-planner-v1",
  partialize: ({ draft, trips }) => ({ draft, trips }),
}));

const subscribeToClient = () => () => {};
const browserSnapshot = () => true;
const serverSnapshot = () => false;

/** Storage is synchronous; wait until the browser's persisted snapshot has mounted. */
export function usePlannerReady() {
  return useSyncExternalStore(subscribeToClient, browserSnapshot, serverSnapshot);
}
