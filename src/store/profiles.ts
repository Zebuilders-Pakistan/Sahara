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
  ownerId?: string;
  isOwner?: boolean;
  careRole?: "family_admin" | "nurse_caregiver" | "family_viewer" | null;
}

export interface RemoteProfile {
  id: string;
  name: string;
  language: Lang;
  is_owner?: boolean;
  care_role?: "family_admin" | "nurse_caregiver" | "family_viewer" | null;
}

interface Saved {
  profiles: Profile[];
  activeId: string | null;
}

interface ProfileStore extends Saved {
  add: (name: string, lang: Lang) => Profile;
  addRemote: (ownerId: string, profile: RemoteProfile) => Profile;
  mergeRemote: (ownerId: string, profiles: RemoteProfile[]) => void;
  clearRemote: () => void;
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
    addRemote: (ownerId, remote) => {
      const profile: Profile = {
        id: remote.id,
        name: remote.name,
        lang: remote.language,
        ownerId,
        isOwner: remote.is_owner ?? true,
        careRole: remote.care_role ?? null,
      };
      const profiles = get().profiles.filter((item) => item.id !== profile.id);
      save({ profiles: [...profiles, profile], activeId: profile.id });
      return profile;
    },
    mergeRemote: (ownerId, remoteProfiles) => {
      const profiles = get().profiles.filter((profile) => !profile.ownerId);
      const byId = new Map(profiles.map((profile) => [profile.id, profile]));
      for (const remote of remoteProfiles) {
        byId.set(remote.id, {
          id: remote.id,
          name: remote.name,
          lang: remote.language,
          ownerId,
          isOwner: remote.is_owner ?? true,
          careRole: remote.care_role ?? null,
        });
      }
      const next = [...byId.values()];
      const current = next.find((profile) => profile.id === get().activeId);
      const activeId =
        current?.ownerId === ownerId
          ? current.id
          : (remoteProfiles[0]?.id ?? current?.id ?? null);
      save({ profiles: next, activeId });
    },
    clearRemote: () => {
      const profiles = get().profiles.filter((profile) => !profile.ownerId);
      const activeId = profiles.some((profile) => profile.id === get().activeId) ? get().activeId : (profiles[0]?.id ?? null);
      save({ profiles, activeId });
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
