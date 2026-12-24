import { create } from "zustand";
import { storage } from "@/adapters";
import { newId } from "@/logic/list";
import type { Card, Lang } from "@/logic/types";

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

export interface SavedSentenceItem {
  id: string;
  cards: Card[];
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
  favourites: string[];
  savedSentences: SavedSentenceItem[];
}

interface ActivityStore extends Saved {
  recordSpoken: (text: string, lang: Lang) => void;
  savePhrase: (item: Omit<SavedPhraseItem, "id">) => void;
  removeSavedPhrase: (id: string) => void;
  toggleFavourite: (cardId: string) => void;
  saveSentence: (cards: Card[]) => void;
  removeSavedSentence: (id: string) => void;
  clearHistory: () => void;
}

export const useActivity = create<ActivityStore>((set, get) => {
  const stored = storage.get<Saved>(KEY, {
    spokenCount: 0,
    recent: [],
    savedPhrases: defaultSaved,
    favourites: [],
    savedSentences: [],
  });
  const initial: Saved = {
    spokenCount: stored.spokenCount ?? 0,
    recent: stored.recent ?? [],
    savedPhrases: stored.savedPhrases ?? defaultSaved,
    favourites: stored.favourites ?? [],
    savedSentences: stored.savedSentences ?? [],
  };

  const persist = (patch: Partial<Saved>) => {
    set(patch);
    const { spokenCount, recent, savedPhrases, favourites, savedSentences } = get();
    storage.set<Saved>(KEY, { spokenCount, recent, savedPhrases, favourites, savedSentences });
  };

  return {
    ...initial,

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

    toggleFavourite: (cardId) => {
      const favourites = get().favourites;
      persist({
        favourites: favourites.includes(cardId)
          ? favourites.filter((id) => id !== cardId)
          : [...favourites, cardId],
      });
    },

    saveSentence: (cards) => {
      if (!cards.length) return;
      const signature = cards.map((card) => card.id).join("|");
      const exists = get().savedSentences.some((sentence) =>
        sentence.cards.map((card) => card.id).join("|") === signature,
      );
      if (exists) return;
      persist({
        savedSentences: [{ id: newId("sentence"), cards: cards.map((card) => ({ ...card })) }, ...get().savedSentences].slice(0, 50),
      });
    },

    removeSavedSentence: (id) => {
      persist({ savedSentences: get().savedSentences.filter((sentence) => sentence.id !== id) });
    },

    clearHistory: () => {
      storage.remove(KEY);
      set({ spokenCount: 0, recent: [], savedPhrases: defaultSaved, favourites: [], savedSentences: [] });
    },
  };
});
