import { create } from "zustand";
import { storage } from "@/adapters";
import { newId } from "@/logic/list";
import type { Lang } from "@/logic/types";

// Communicator profiles saved on the device (guest mode). Later: sync with /api/profiles when signed in.
const KEY = "profiles";

export interface Profile {
  id: string;
  name: string;
  lang: Lang;
}

interface Saved {
  profiles: Profile[];
  activeId: string | null;
}

interface ProfileStore extends Saved {
  add: (name: string, lang: Lang) => Profile;
  remove: (id: string) => void;
  setActive: (id: string) => void;
  clearAll: () => void;
}

export const useProfiles = create<ProfileStore>((set, get) => {
  const save = (patch: Partial<Saved>) => {
    set(patch);
    const { profiles, activeId } = get();
    storage.set<Saved>(KEY, { profiles, activeId });
  };
  return {
    ...storage.get<Saved>(KEY, { profiles: [], activeId: null }),
    add: (name, lang) => {
      const p: Profile = { id: newId("profile"), name: name.trim(), lang };
      const { profiles, activeId } = get();
      save({ profiles: [...profiles, p], activeId: activeId ?? p.id });
      return p;
    },
    remove: (id) => {
      const profiles = get().profiles.filter((p) => p.id !== id);
      const activeId = get().activeId === id ? (profiles[0]?.id ?? null) : get().activeId;
      save({ profiles, activeId });
    },
    setActive: (id) => save({ activeId: id }),
    clearAll: () => {
      storage.remove(KEY);
      set({ profiles: [], activeId: null });
    },
  };
});
