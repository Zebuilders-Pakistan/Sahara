import { compose } from "@/logic/sentence";
import { speakCards } from "@/lib/speak";
import { useT } from "@/i18n";
import { useSentence } from "@/store/sentence";
import { useSettings } from "@/store/settings";
import { CardButton } from "./CardButton";

export function SentenceBar() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const { cards, removeLast, removeAt, clear } = useSentence();
  const text = compose(cards, lang);

  return (
    <section aria-label="Sentence" className="sticky top-0 z-10 -mx-4 border-b-2 border-line bg-mist px-4 pb-3 pt-2">
      <div className="flex min-h-24 items-center gap-2 overflow-x-auto rounded-2xl border-2 border-line bg-white p-2">
        {cards.length === 0 ? (
          <p className="px-2 text-lg opacity-60">{t("emptySentence")}</p>
        ) : (
          cards.map((c, i) => (
            <div key={`${c.id}-${i}`} className="shrink-0">
              <CardButton card={c} lang={lang} small onClick={() => removeAt(i)} />
            </div>
          ))
        )}
      </div>
      {text && (
        <p className="mt-2 text-xl font-bold" aria-live="polite">
          {text}
        </p>
      )}
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          disabled={!cards.length}
          onClick={() => speakCards(cards)}
          className="flex-1 rounded-2xl bg-amber px-4 py-4 text-2xl font-bold text-ink disabled:opacity-40"
        >
          🔊 {t("speak")}
        </button>
        <button type="button" disabled={!cards.length} onClick={() => speakCards(cards)} className="rounded-2xl border-2 border-ink/30 bg-white px-4 text-lg font-bold disabled:opacity-40">
          ↻ {t("repeat")}
        </button>
        <button type="button" disabled={!cards.length} onClick={removeLast} className="rounded-2xl border-2 border-ink/30 bg-white px-4 text-lg font-bold disabled:opacity-40">
          ⌫ {t("back")}
        </button>
        <button type="button" disabled={!cards.length} onClick={clear} className="rounded-2xl border-2 border-ink/30 bg-white px-4 text-lg font-bold disabled:opacity-40">
          ✕ {t("clear")}
        </button>
      </div>
    </section>
  );
}
