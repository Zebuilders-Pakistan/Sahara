import { compose } from "@/logic/sentence";
import { speakCards } from "@/lib/speak";
import { useT } from "@/i18n";
import { useActivity } from "@/store/activity";
import { useSentence } from "@/store/sentence";
import { useSettings } from "@/store/settings";
import { CardButton } from "./CardButton";

export function SentenceBar() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const { cards, removeLast, removeAt, clear } = useSentence();
  const savePhrase = useActivity((s) => s.savePhrase);
  const text = compose(cards, lang);

  const handleSave = () => {
    if (!cards.length) return;
    savePhrase({
      en: compose(cards, "en"),
      ur: compose(cards, "ur"),
      emoji: cards[0]?.emoji ?? "💬",
    });
  };

  return (
    <section aria-label="Sentence" className="sticky top-[4.25rem] z-10 rounded-3xl border border-line bg-white p-3.5 shadow-sm sm:p-4">
      <div className="flex min-h-24 items-center gap-2 overflow-x-auto rounded-2xl border-2 border-dashed border-line bg-mist/60 p-2.5">
        {cards.length === 0 ? (
          <p className="px-2 text-base font-bold text-ink/55 sm:text-lg">{t("emptySentence")}</p>
        ) : (
          cards.map((c, i) => (
            <div key={`${c.id}-${i}`} className="shrink-0">
              <CardButton card={c} lang={lang} small onClick={() => removeAt(i)} />
            </div>
          ))
        )}
      </div>
      {text && (
        <p className="mt-2.5 px-1 text-xl font-bold text-ink" aria-live="polite">
          {text}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!cards.length}
          onClick={() => speakCards(cards)}
          className="min-h-12 flex-1 basis-40 rounded-2xl bg-amber px-5 py-3 text-xl font-bold text-ink shadow-xs transition hover:brightness-95 active:scale-[0.99] disabled:opacity-40"
        >
          🔊 {t("speak")}
        </button>
        <button
          type="button"
          disabled={!cards.length}
          onClick={() => speakCards(cards)}
          className="min-h-12 rounded-2xl border-2 border-line bg-white px-4 text-base font-bold transition hover:border-teal disabled:opacity-40"
        >
          ↻ {t("repeat")}
        </button>
        <button
          type="button"
          disabled={!cards.length}
          onClick={handleSave}
          className="min-h-12 rounded-2xl border-2 border-line bg-white px-4 text-base font-bold text-royal transition hover:border-royal disabled:opacity-40"
        >
          ★ {t("saveSentence")}
        </button>
        <button
          type="button"
          disabled={!cards.length}
          onClick={removeLast}
          className="min-h-12 rounded-2xl border-2 border-line bg-white px-4 text-base font-bold transition hover:border-teal disabled:opacity-40"
        >
          ⌫ {t("back")}
        </button>
        <button
          type="button"
          disabled={!cards.length}
          onClick={clear}
          className="min-h-12 rounded-2xl border-2 border-line bg-white px-4 text-base font-bold text-coral transition hover:border-coral disabled:opacity-40"
        >
          ✕ {t("clear")}
        </button>
      </div>
    </section>
  );
}
