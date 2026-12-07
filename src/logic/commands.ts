import type { Card, Command } from "./types";

// Turns what the microphone heard into an app command.
// OWNER: Voice & accessibility lead. Keep the command list SHORT and always
// leave tapping as an alternative. Add Urdu words as you test with real voices.

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

export function parseCommand(transcript: string, cards: Card[]): Command | null {
  const t = transcript.trim().toLowerCase();
  if (!t) return null;

  if (has(t, ["emergency", "ایمرجنسی", "ہنگامی"])) return { type: "emergency" };
  if (has(t, ["repeat", "again", "دوبارہ", "پھر سے"])) return { type: "repeat" };
  if (has(t, ["clear", "delete all", "صاف"])) return { type: "clear" };
  if (has(t, ["back", "undo", "پیچھے"])) return { type: "back" };
  if (t === "speak" || has(t, ["say it", "بولو", "بولیں"])) return { type: "speak" };

  // "I need water" -> cards [I, need, water]
  const matched: Card[] = [];
  for (const token of t.split(/\s+/)) {
    const card = cards.find((c) => c.en.toLowerCase() === token || c.ur === token);
    if (card) matched.push(card);
  }
  return matched.length >= 2 ? { type: "phrase", cards: matched } : null;
}
