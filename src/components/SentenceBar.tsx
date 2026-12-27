import { useEffect, useRef, useState } from "react";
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
  const dualLanguage = useSettings((s) => s.dualLanguage);
  const { cards, removeLast, removeAt, clear } = useSentence();
  const saveSentence = useActivity((s) => s.saveSentence);
  const savePhrase = useActivity((s) => s.savePhrase);
  const text = compose(cards, lang);
  const [fullScreen, setFullScreen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!fullScreen) return;
    closeButtonRef.current?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullScreen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [fullScreen]);

  const handleSave = () => {
    if (!cards.length) return;
    saveSentence(cards);
    savePhrase({
      en: compose(cards, "en"),
      ur: compose(cards, "ur"),
      emoji: cards[0]?.emoji ?? "💬",
    });
  };

  return (
    <>
    <section aria-label="Sentence" className="sticky top-[4.25rem] z-10 rounded-3xl border border-line bg-white p-3.5 shadow-sm sm:p-4">
      <div className="flex min-h-24 items-center gap-2 overflow-x-auto rounded-2xl border-2 border-dashed border-line bg-mist/60 p-2.5">
        {cards.length === 0 ? (
          <p className="px-2 text-base font-bold text-ink/55 sm:text-lg">{t("emptySentence")}</p>
        ) : (
          cards.map((c, i) => (
            <div key={`${c.id}-${i}`} className="shrink-0">
              <CardButton card={c} lang={lang} small dualLanguage={dualLanguage} onClick={() => removeAt(i)} />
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
          onClick={() => setFullScreen(true)}
          className="min-h-12 rounded-2xl border-2 border-line bg-white px-4 text-base font-bold transition hover:border-teal disabled:opacity-40"
        >
          ⛶ {t("fullScreen")}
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
    {fullScreen && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("fullScreenSentence")}
        className="fixed inset-0 z-[70] flex flex-col bg-white p-4 text-ink sm:p-8"
      >
        <div className="flex justify-end">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setFullScreen(false)}
            className="min-h-12 min-w-12 rounded-2xl border-2 border-line bg-white px-5 text-base font-bold hover:border-coral"
          >
            ✕ {t("close")}
          </button>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <p
            dir={lang === "ur" ? "rtl" : "ltr"}
            lang={lang}
            className="max-w-5xl text-5xl font-bold leading-tight sm:text-7xl"
            aria-live="polite"
          >
            {text}
          </p>
          {dualLanguage && lang !== "ur" && (
            <p dir="rtl" lang="ur" className="max-w-5xl text-4xl font-bold sm:text-6xl">
              {compose(cards, "ur")}
            </p>
          )}
          {dualLanguage && lang === "ur" && (
            <p dir="ltr" lang="en" className="max-w-5xl text-4xl font-bold sm:text-6xl">
              {compose(cards, "en")}
            </p>
          )}
          <button
            type="button"
            onClick={() => void speakCards(cards)}
            className="min-h-12 min-w-48 rounded-2xl bg-amber px-8 py-3 text-2xl font-bold text-ink"
          >
            🔊 {t("speak")}
          </button>
        </div>
      </div>
    )}
    </>
  );
}
