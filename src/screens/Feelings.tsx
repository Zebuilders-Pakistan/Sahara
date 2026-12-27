import { useState } from "react";
import { CardButton } from "@/components/CardButton";
import { PageHeader, Section } from "@/components/ui";
import { starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import type { Card } from "@/logic/types";
import { speakCards, speakText } from "@/lib/speak";
import { useSettings } from "@/store/settings";

const comfortNeeds = [
  { id: "quiet", emoji: "🤫", en: "It is too loud. I need quiet, please.", ur: "یہاں بہت شور ہے۔ مجھے خاموشی چاہیے۔" },
  { id: "break", emoji: "🌿", en: "I need a short break.", ur: "مجھے تھوڑا وقفہ چاہیے۔" },
  { id: "hug", emoji: "🫂", en: "Can I have a hug, please?", ur: "کیا آپ مجھے گلے لگا سکتے ہیں؟" },
  { id: "space", emoji: "🫧", en: "Please give me some space.", ur: "براہِ کرم مجھے تھوڑی جگہ دیں۔" },
];

export function Feelings() {
  const t = useT();
  const { lang, rate } = useSettings();
  const [lastSpoken, setLastSpoken] = useState("");
  const isUr = lang === "ur";

  const cards = starterCards.filter((c) => c.category === "feelings");

  const handleCard = (card: Card) => {
    const phrase = isUr ? card.spokenUr ?? card.ur : card.spokenEn ?? card.en;
    setLastSpoken(`${card.emoji} ${phrase}`);
    speakCards([card]);
  };

  return (
    <div className="space-y-6 py-2">
      <PageHeader
        icon="😊"
        title={t("feelings")}
        subtitle={
          isUr
            ? "اپنے جذبات یا آرام کی ضرورت ایک کلک میں بتائیں۔"
            : "Tap any feeling or sensory comfort card to speak the full sentence aloud."
        }
      />

      {lastSpoken && (
        <div
          role="alert"
          dir={isUr ? "rtl" : "ltr"}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-4 border-ink bg-ink p-4 text-white"
        >
          <p className="min-w-0 flex-1 text-3xl font-extrabold leading-snug sm:text-5xl" aria-live="polite">
            {lastSpoken}
          </p>
          <button
            type="button"
            onClick={() => speakText(lastSpoken.replace(/^[^\s]+\s/, ""), lang, rate)}
            className="min-h-12 rounded-xl bg-amber px-5 py-3 text-base font-extrabold text-ink"
          >
            🔊 {t("repeat")}
          </button>
        </div>
      )}

      <Section title={isUr ? "میں کیسا محسوس کر رہا/رہی ہوں" : "How I am feeling"}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {cards.map((c) => (
            <CardButton key={c.id} card={c} lang={lang} onClick={handleCard} />
          ))}
        </div>
      </Section>

      <Section title={isUr ? "فوری آرام اور حسی ضروریات" : "Sensory & Comfort Requests"}>
        <div className="grid gap-3 sm:grid-cols-2">
          {comfortNeeds.map((n) => {
            const text = isUr ? n.ur : n.en;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  setLastSpoken(`${n.emoji} ${text}`);
                  speakText(text, lang, rate);
                }}
                className="flex min-h-16 items-center gap-3.5 rounded-2xl border-2 border-line bg-white p-4 text-start font-bold shadow-2xs transition hover:border-teal active:scale-[0.99]"
              >
                <span aria-hidden className="text-3xl">
                  {n.emoji}
                </span>
                <span className="text-base sm:text-lg">{text}</span>
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
