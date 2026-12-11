
import type { Card, Command } from "./types";

// Keep commands short and always leave tapping as an alternative.
const normalize = (text: string) =>
  text.trim().toLowerCase().replace(/[؟،۔,.!?]/g, "");

const has = (text: string, words: string[]) =>
  words.some((word) => text.includes(word));

export function parseCommand(transcript: string, cards: Card[]): Command | null {
  const t = normalize(transcript);
  if (!t) return null;

  if (has(t, ["emergency", "ایمرجنسی", "ہنگامی", "مدد"])) {
    return { type: "emergency" };
  }

  if (has(t, ["repeat", "again", "دوبارہ", "پھر سے", "ایک بار پھر"])) {
    return { type: "repeat" };
  }

  if (has(t, ["clear", "delete all", "صاف", "سب صاف", "مٹا دو"])) {
    return { type: "clear" };
  }

  if (has(t, ["back", "undo", "پیچھے", "واپس"])) {
    return { type: "back" };
  }

  if (
    t === "speak" ||
    has(t, ["say it", "speak it", "بولو", "بولیں", "سناؤ", "سنائیں"])
  ) {
    return { type: "speak" };
  }

  // Match English and Urdu card words.
  const matched: Card[] = [];

  for (const token of t.split(/\s+/)) {
    const card = cards.find(
      (c) =>
        normalize(c.en) === token ||
        normalize(c.ur) === token
    );

    if (card) matched.push(card);
  }

  return matched.length >= 2 ? { type: "phrase", cards: matched } : null;
}
