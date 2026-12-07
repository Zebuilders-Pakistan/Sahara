import { create } from "zustand";
import { storage } from "@/adapters";
import { newId } from "@/logic/list";
import type { Card } from "@/logic/types";

// Caregiver-made cards, saved on the device (guest mode). Later: sync with /api/cards when signed in.
const KEY = "customCards";

export type NewCard = Pick<Card, "category" | "role" | "en" | "ur" | "emoji" | "imageData">;

interface CustomCardStore {
  cards: Card[];
  add: (c: NewCard) => Card;
  remove: (id: string) => void;
  clearAll: () => void;
}

export const useCustomCards = create<CustomCardStore>((set, get) => {
  const save = (cards: Card[]) => {
    storage.set(KEY, cards);
    set({ cards });
  };
  return {
    cards: storage.get<Card[]>(KEY, []),
    add: (c) => {
      const card: Card = { ...c, id: newId("card"), custom: true };
      save([...get().cards, card]);
      return card;
    },
    remove: (id) => save(get().cards.filter((c) => c.id !== id)),
    clearAll: () => {
      storage.remove(KEY);
      set({ cards: [] });
    },
  };
});
