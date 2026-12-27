import { describe, expect, it } from "vitest";
import { emergencyPhrases, starterCards } from "./starterCards";

describe("one-tap urgent feeling cards", () => {
  it("provides complete English and Urdu sentences for the urgent feelings", () => {
    const urgentIds = ["scared", "pain", "sick", "overwhelmed", "too-loud"];
    const cards = urgentIds.map((id) => starterCards.find((card) => card.id === id));

    expect(cards.every(Boolean)).toBe(true);
    for (const card of cards) {
      expect(card?.spokenEn).toMatch(/[.!?]$/);
      expect(card?.spokenUr).toBeTruthy();
    }
  });

  it("provides complete bilingual messages on every emergency card", () => {
    expect(emergencyPhrases.length).toBeGreaterThan(0);
    for (const phrase of emergencyPhrases) {
      expect(phrase.en).toMatch(/[.!?]$/);
      expect(phrase.ur).toBeTruthy();
    }
  });
});
