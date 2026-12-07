import { create } from "zustand";
import { storage } from "@/adapters";
import { defaultRoutine, type RoutineStep } from "@/data/routine";
import { moveItem, newId } from "@/logic/list";

// Daily picture schedule, saved on the device.
const KEY = "routine";

interface Saved {
  steps: RoutineStep[];
  done: string[];
}

interface RoutineStore extends Saved {
  toggle: (id: string) => void;
  resetDay: () => void;
  add: (step: Omit<RoutineStep, "id">) => void;
  remove: (id: string) => void;
  move: (id: string, dir: -1 | 1) => void;
  clearAll: () => void;
}

export const useRoutine = create<RoutineStore>((set, get) => {
  const save = (patch: Partial<Saved>) => {
    set(patch);
    const { steps, done } = get();
    storage.set<Saved>(KEY, { steps, done });
  };
  return {
    ...storage.get<Saved>(KEY, { steps: defaultRoutine, done: [] }),
    toggle: (id) => {
      const done = get().done;
      save({ done: done.includes(id) ? done.filter((d) => d !== id) : [...done, id] });
    },
    resetDay: () => save({ done: [] }),
    add: (step) => save({ steps: [...get().steps, { ...step, id: newId("step") }] }),
    remove: (id) => save({ steps: get().steps.filter((s) => s.id !== id), done: get().done.filter((d) => d !== id) }),
    move: (id, dir) => save({ steps: moveItem(get().steps, id, dir) }),
    clearAll: () => {
      storage.remove(KEY);
      set({ steps: defaultRoutine, done: [] });
    },
  };
});
