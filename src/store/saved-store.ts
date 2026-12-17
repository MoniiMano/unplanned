import { create } from "zustand";
import { persist } from "zustand/middleware";

type SavedState = {
  ids: string[];
  toggle: (id: string) => void;
  save: (id: string) => void;
  remove: (id: string) => void;
};

export const useSavedStore = create<SavedState>()(
  persist((set) => ({
    ids: [],
    toggle: (id) => set(({ ids }) => ({ ids: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] })),
    save: (id) => set(({ ids }) => ({ ids: ids.includes(id) ? ids : [...ids, id] })),
    remove: (id) => set(({ ids }) => ({ ids: ids.filter((item) => item !== id) })),
  }), { name: "unplanned-saved-v1", partialize: ({ ids }) => ({ ids }) }),
);
