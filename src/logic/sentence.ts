import type { Card, Lang } from "./types";

// Builds the spoken / displayed sentence from selected cards.
// OWNER: Language & content lead. Urdu grammar here is a simple, reviewable
// first version (word order + dative subject). Expand with real user testing.

const URDU_RANK: Record<Card["role"], number> = {
  subject: 0,
  modifier: 1,
  object: 2,
  action: 3,
  verb: 4,
  standalone: 5,
};

const word = (c: Card, lang: Lang) => (lang === "ur" ? c.spokenUr ?? c.ur : c.spokenEn ?? c.en);

export function composeEnglish(cards: Card[]): string {
  const out: string[] = [];
  cards.forEach((c, i) => {
    const prev = cards[i - 1];
    if (c.role === "action" && prev?.role === "verb") out.push("to");
    out.push(word(c, "en"));
  });
  return out.join(" ");
}

export function composeUrdu(cards: Card[]): string {
  const hasDative = cards.some((c) => c.role === "verb" && c.dative);
  return cards
    .map((c, index) => ({ c, index }))
    .sort((a, b) => URDU_RANK[a.c.role] - URDU_RANK[b.c.role] || a.index - b.index)
    .map(({ c }) => (c.role === "subject" && hasDative && c.urDative ? c.urDative : word(c, "ur")))
    .join(" ");
}

export function compose(cards: Card[], lang: Lang): string {
  if (cards.length === 0) return "";
  return lang === "ur" ? composeUrdu(cards) : composeEnglish(cards);
}
