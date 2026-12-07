import type { StorageAdapter } from "./types";

// Simple key/value storage. Swap for IndexedDB if data grows (photos, offline queue).
export const webStorage: StorageAdapter = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(`sahaara:${key}`);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`sahaara:${key}`, JSON.stringify(value));
    } catch {
      /* storage full or blocked: app keeps working in memory */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(`sahaara:${key}`);
    } catch {
      /* ignore */
    }
  },
};
