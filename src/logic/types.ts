// Core types shared by screens, logic and the API.
// NO browser code in src/logic (keeps the web -> mobile app move easy).

export type Lang = "en" | "ur";

/** Grammar role of a card. Used to order Urdu sentences (subject, object, action, verb). */
export type Role = "subject" | "verb" | "action" | "object" | "modifier" | "standalone";

export type CategoryId = "core" | "food" | "people" | "places" | "activities" | "feelings";

export interface Card {
  id: string;
  category: CategoryId;
  role: Role;
  /** Text shown on the card */
  en: string;
  ur: string;
  /** What is spoken inside a sentence (defaults to en / ur) */
  spokenEn?: string;
  spokenUr?: string;
  /** Urdu subject form used with dative verbs, e.g. I -> مجھے with want/need/like */
  urDative?: string;
  /** Verb that takes a dative subject in Urdu (want, need, like) */
  dative?: boolean;
  /** Temporary picture. Replace with the open symbol library (see docs/SYMBOLS.md) */
  emoji: string;
  /** Optional recorded voice files in /public/audio (works offline) */
  audio?: { en?: string; ur?: string };
  /** Caregiver-made cards: compressed photo as data URL */
  imageData?: string;
  /** Optional open-source AAC symbol URL */
  symbolUrl?: string;
  custom?: boolean;
}

export interface Category {
  id: CategoryId;
  en: string;
  ur: string;
  emoji: string;
}

export interface Phrase {
  id: string;
  en: string;
  ur: string;
  emoji: string;
}

export type Command =
  | { type: "emergency" }
  | { type: "speak" }
  | { type: "repeat" }
  | { type: "clear" }
  | { type: "back" }
  | { type: "phrase"; cards: Card[] };
