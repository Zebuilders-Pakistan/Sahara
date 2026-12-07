import { useEffect, useState } from "react";
import { speech } from "@/adapters";
import { CardButton } from "@/components/CardButton";
import { SentenceBar } from "@/components/SentenceBar";
import { Notice } from "@/components/ui";
import { categories, starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import type { CategoryId } from "@/logic/types";
import { speakText } from "@/lib/speak";
import { useCustomCards } from "@/store/customCards";
import { useSentence } from "@/store/sentence";
import { useSettings } from "@/store/settings";

// OWNER: @Alizay11eng (card experience). Main talking screen.
// Ideas to build: favourites row, saved sentences, drag to reorder, bigger/smaller grid.
export function Board() {
  const t = useT();
  const { lang, rate } = useSettings();
  const add = useSentence((s) => s.add);
  const [cat, setCat] = useState<CategoryId>("core");
  const [noUrdu, setNoUrdu] = useState(false);

  useEffect(() => {
    if (lang === "ur") speech.hasVoice("ur").then((ok) => setNoUrdu(!ok));
    else setNoUrdu(false);
  }, [lang]);

  const custom = useCustomCards((s) => s.cards);
  const cards = [...starterCards, ...custom].filter((c) => c.category === cat);

  return (
    <div>
      <SentenceBar />
      {noUrdu && (
        <div className="mt-3">
          <Notice tone="warning">{t("noUrduVoice")}</Notice>
        </div>
      )}
      <div role="tablist" className="mt-3 flex gap-2 overflow-x-auto pb-2">
        {categories.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={cat === c.id}
            onClick={() => setCat(c.id)}
            className={`shrink-0 rounded-full border-2 px-4 py-2 text-lg font-bold ${
              cat === c.id ? "border-teal bg-teal text-white" : "border-line bg-white"
            }`}
          >
            {c.emoji} {lang === "ur" ? c.ur : c.en}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {cards.map((c) => (
          <CardButton
            key={c.id}
            card={c}
            lang={lang}
            onClick={(card) => {
              add(card);
              speakText(lang === "ur" ? card.spokenUr ?? card.ur : card.spokenEn ?? card.en, lang, rate, card.audio?.[lang]);
            }}
          />
        ))}
      </div>
    </div>
  );
}
