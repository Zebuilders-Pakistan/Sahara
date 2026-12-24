
import { create } from "zustand";
import { storage } from "@/adapters";
import type { Lang } from "@/logic/types";

export interface Settings {
  lang: Lang;
  rate: number;
  fontScale: number;
  highContrast: boolean;
  voiceMode: boolean;
  speakConfirmation: boolean;
}

const defaults: Settings = {
  lang: "en",
  rate: 1,
  fontScale: 1,
  highContrast: false,
  voiceMode: false,
  speakConfirmation: true,
};

interface SettingsStore extends Settings {
  set: (patch: Partial<Settings>) => void;
}

export const useSettings = create<SettingsStore>((set, get) => ({
  ...storage.get<Settings>("settings", defaults),
  set: (patch) => {
    set(patch);
    const {
      lang,
      rate,
      fontScale,
      highContrast,
      voiceMode,
      speakConfirmation,
    } = get();

    storage.set<Settings>("settings", {
      lang,
      rate,
      fontScale,
      highContrast,
      voiceMode,
      speakConfirmation,
    });
  },
}));
