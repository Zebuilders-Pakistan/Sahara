import { create } from "zustand";
import { pin, storage } from "@/adapters";

const KEY = "focusLock";

interface SavedFocusLock {
  salt: string | null;
  hash: string | null;
  locked: boolean;
}

interface FocusLockStore extends SavedFocusLock {
  setPin: (value: string) => Promise<void>;
  lock: () => void;
  unlock: (value: string) => Promise<boolean>;
  clear: () => void;
}

const initial = storage.get<SavedFocusLock>(KEY, { salt: null, hash: null, locked: false });

export const useFocusLock = create<FocusLockStore>((set, get) => {
  const save = (next: SavedFocusLock) => {
    storage.set(KEY, next);
    set(next);
  };
  return {
    ...initial,
    setPin: async (value) => {
      const { salt, hash } = await pin.createHash(value);
      save({ salt, hash, locked: true });
    },
    lock: () => {
      const { salt, hash } = get();
      if (salt && hash) save({ salt, hash, locked: true });
    },
    unlock: async (value) => {
      const { salt, hash } = get();
      if (!salt || !hash || !(await pin.verify(value, salt, hash))) return false;
      save({ salt, hash, locked: false });
      return true;
    },
    clear: () => {
      storage.remove(KEY);
      set({ salt: null, hash: null, locked: false });
    },
  };
});

export const FOCUS_ROUTES = ["/board", "/feelings", "/routine", "/emergency"] as const;

export function isFocusRoute(pathname: string): boolean {
  return FOCUS_ROUTES.includes(pathname as (typeof FOCUS_ROUTES)[number]);
}
