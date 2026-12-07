import { create } from "zustand";
import type { Card } from "@/logic/types";

interface SentenceStore {
  cards: Card[];
  add: (c: Card) => void;
  addMany: (c: Card[]) => void;
  removeLast: () => void;
  removeAt: (i: number) => void;
  clear: () => void;
}

export const useSentence = create<SentenceStore>((set) => ({
  cards: [],
  add: (c) => set((s) => ({ cards: [...s.cards, c] })),
  addMany: (c) => set((s) => ({ cards: [...s.cards, ...c] })),
  removeLast: () => set((s) => ({ cards: s.cards.slice(0, -1) })),
  removeAt: (i) => set((s) => ({ cards: s.cards.filter((_, idx) => idx !== i) })),
  clear: () => set({ cards: [] }),
}));
