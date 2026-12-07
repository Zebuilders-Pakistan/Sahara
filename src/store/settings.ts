import { create } from "zustand";
import { storage } from "@/adapters";
import type { Lang } from "@/logic/types";

export interface Settings {
  lang: Lang;
  rate: number; // speaking speed
  fontScale: number; // 1 = normal
  highContrast: boolean;
  voiceMode: boolean;
}

const defaults: Settings = { lang: "en", rate: 1, fontScale: 1, highContrast: false, voiceMode: false };

interface SettingsStore extends Settings {
  set: (patch: Partial<Settings>) => void;
}

export const useSettings = create<SettingsStore>((set, get) => ({
  ...storage.get<Settings>("settings", defaults),
  set: (patch) => {
    set(patch);
    const { lang, rate, fontScale, highContrast, voiceMode } = get();
    storage.set<Settings>("settings", { lang, rate, fontScale, highContrast, voiceMode });
  },
}));
