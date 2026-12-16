import { create } from "zustand";
import { storage } from "@/adapters";
import { newId } from "@/logic/list";
import type { Lang } from "@/logic/types";

const KEY = "activity";

export interface SpokenHistoryItem {
  id: string;
  text: string;
  lang: Lang;
  at: string;
}

export interface SavedPhraseItem {
  id: string;
  en: string;
  ur: string;
  emoji: string;
}

const defaultSaved: SavedPhraseItem[] = [
  { id: "sp-water", en: "I want water", ur: "مجھے پانی چاہیے", emoji: "💧" },
  { id: "sp-help", en: "I need help", ur: "مجھے مدد چاہیے", emoji: "🆘" },
  { id: "sp-happy", en: "I am feeling happy", ur: "میں خوش ہوں", emoji: "😊" },
  { id: "sp-toilet", en: "I need the toilet", ur: "مجھے واش روم جانا ہے", emoji: "🚻" },
];

interface Saved {
  spokenCount: number;
  recent: SpokenHistoryItem[];
  savedPhrases: SavedPhraseItem[];
}

interface ActivityStore extends Saved {
  recordSpoken: (text: string, lang: Lang) => void;
  savePhrase: (item: Omit<SavedPhraseItem, "id">) => void;
  removeSavedPhrase: (id: string) => void;
  clearHistory: () => void;
}

export const useActivity = create<ActivityStore>((set, get) => {
  const persist = (patch: Partial<Saved>) => {
    set(patch);
    const { spokenCount, recent, savedPhrases } = get();
    storage.set<Saved>(KEY, { spokenCount, recent, savedPhrases });
  };

  return {
    ...storage.get<Saved>(KEY, { spokenCount: 0, recent: [], savedPhrases: defaultSaved }),

    recordSpoken: (text, lang) => {
      const clean = text.trim();
      if (!clean) return;
      const item: SpokenHistoryItem = { id: newId("spk"), text: clean, lang, at: new Date().toISOString() };
      const prev = get().recent.filter((r) => r.text !== clean);
      persist({
        spokenCount: get().spokenCount + 1,
        recent: [item, ...prev].slice(0, 8),
      });
    },

    savePhrase: (item) => {
      const exists = get().savedPhrases.some((p) => p.en === item.en && p.ur === item.ur);
      if (exists) return;
      persist({ savedPhrases: [{ ...item, id: newId("sp") }, ...get().savedPhrases] });
    },

    removeSavedPhrase: (id) => {
      persist({ savedPhrases: get().savedPhrases.filter((p) => p.id !== id) });
    },

    clearHistory: () => {
      storage.remove(KEY);
      set({ spokenCount: 0, recent: [], savedPhrases: defaultSaved });
    },
  };
});
