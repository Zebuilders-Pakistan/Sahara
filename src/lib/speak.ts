import { speech } from "@/adapters";
import { compose } from "@/logic/sentence";
import type { Card, Lang } from "@/logic/types";
import { useActivity } from "@/store/activity";
import { useSettings } from "@/store/settings";

/** Speak a list of cards (a sentence) in the current language. */
export async function speakCards(cards: Card[]) {
  const { lang, rate } = useSettings.getState();
  const text = compose(cards, lang);
  if (!text) return;
  const audioUrl = cards.length === 1 ? cards[0].audio?.[lang] : undefined;
  await speakText(text, lang, rate, audioUrl);
}

export async function speakText(text: string, lang: Lang, rate = 1, audioUrl?: string) {
  useActivity.getState().recordSpoken(text, lang);
  try {
    await speech.speak(text, { lang, rate, audioUrl });
  } catch {
    /* device has no speech: UI already shows the text */
  }
}
