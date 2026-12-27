import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { speech } from "@/adapters";
import { CardButton } from "@/components/CardButton";
import { SentenceBar } from "@/components/SentenceBar";
import { Notice } from "@/components/ui";
import { categories, starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import { compose } from "@/logic/sentence";
import type { CategoryId } from "@/logic/types";
import { speakCards, speakText } from "@/lib/speak";
import { useActivity } from "@/store/activity";
import { useCustomCards } from "@/store/customCards";
import { useFocusLock } from "@/store/focusLock";
import { useSentence } from "@/store/sentence";
import { useSettings } from "@/store/settings";

export function Board() {
  const t = useT();
  const { lang, rate, gridDensity, dualLanguage, set } = useSettings();
  const add = useSentence((s) => s.add);
  const custom = useCustomCards((s) => s.cards);
  const {
    favourites,
    savedPhrases,
    savedSentences,
    toggleFavourite,
    removeSavedPhrase,
    removeSavedSentence,
  } = useActivity();
  const focusLocked = useFocusLock((s) => s.locked);
  const [searchParams] = useSearchParams();
  const [cat, setCat] = useState<CategoryId | "all">("core");
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [noUrdu, setNoUrdu] = useState(false);

  useEffect(() => {
    const urlQ = searchParams.get("q");
    if (urlQ !== null) setQuery(urlQ);
  }, [searchParams]);

  useEffect(() => {
    if (lang === "ur") speech.hasVoice("ur").then((ok) => setNoUrdu(!ok));
    else setNoUrdu(false);
  }, [lang]);

  const allCards = [...starterCards, ...custom];
  const q = query.trim().toLowerCase();

  const cards = allCards.filter((c) => {
    if (q) return c.en.toLowerCase().includes(q) || c.ur.includes(q);
    return cat === "all" ? true : c.category === cat;
  });

  const gridClass =
    gridDensity === "beginner"
      ? "grid-cols-2 sm:grid-cols-3"
      : gridDensity === "everyday"
        ? "grid-cols-3 sm:grid-cols-4"
        : "grid-cols-3 sm:grid-cols-4 xl:grid-cols-6";

  const favouriteCards = allCards.filter((card) => favourites.includes(card.id));

  return (
    <div className="space-y-4">
      <SentenceBar />

      {!focusLocked && (
        <section
          aria-label={t("boardLayout")}
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-2"
        >
          <span className="px-2 text-sm font-bold text-ink/60">
            {t("gridDensity")}
          </span>

          {(["beginner", "everyday", "full"] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              aria-pressed={gridDensity === preset}
              onClick={() => set({ gridDensity: preset })}
              className={`min-h-12 min-w-12 rounded-xl border-2 px-4 text-sm font-bold transition ${
                gridDensity === preset
                  ? "border-teal bg-teal text-white shadow-xs"
                  : "border-line bg-white text-ink hover:border-teal/50"
              }`}
            >
              {t(
                preset === "beginner"
                  ? "beginner"
                  : preset === "everyday"
                    ? "everyday"
                    : "full",
              )}
            </button>
          ))}

          <button
            type="button"
            aria-pressed={dualLanguage}
            onClick={() => set({ dualLanguage: !dualLanguage })}
            className={`min-h-12 rounded-xl border-2 px-4 text-sm font-bold transition ${
              dualLanguage
                ? "border-royal bg-royal text-white"
                : "border-line bg-white text-ink hover:border-royal/50"
            }`}
          >
            {t("dualLanguage")}: {dualLanguage ? "ON" : "OFF"}
          </button>
        </section>
      )}

      {noUrdu && <Notice tone="warning">{t("noUrduVoice")}</Notice>}

      {/* Pinned Favourite Cards Section */}
      {(favouriteCards.length > 0 || !focusLocked) && (
        <section aria-labelledby="favourites-heading" className="rounded-3xl border border-line bg-white p-3.5 shadow-sm">
          <h2 id="favourites-heading" className="px-1 text-sm font-bold uppercase tracking-wider text-ink/60">
            ★ {t("favourites")}
          </h2>
          {favouriteCards.length === 0 ? (
            <p className="mt-1.5 px-1 text-sm font-bold text-ink/55">{t("noFavourites")}</p>
          ) : (
            <div className={`mt-2.5 grid gap-3 ${gridClass}`}>
              {favouriteCards.map((card) => (
                <CardButton
                  key={card.id}
                  card={card}
                  lang={lang}
                  large={gridDensity === "beginner"}
                  dualLanguage={dualLanguage}
                  onClick={(selected) => {
                    add(selected);
                    speakText(
                      lang === "ur" ? selected.spokenUr ?? selected.ur : selected.spokenEn ?? selected.en,
                      lang,
                      rate,
                      selected.audio?.[lang],
                    );
                  }}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Saved Multi-Card Sentences Section */}
      {savedSentences.length > 0 && (
        <section aria-labelledby="saved-sentences-heading" className="rounded-3xl border border-line bg-white p-3.5 shadow-sm">
          <h2 id="saved-sentences-heading" className="px-1 text-sm font-bold uppercase tracking-wider text-ink/60">
            ★ {t("savedSentences")}
          </h2>
          <div className="mt-2 space-y-2">
            {savedSentences.map((sentence) => {
              const sentenceText = compose(sentence.cards, lang);
              return (
                <div key={sentence.id} className="flex min-h-12 items-center gap-2 rounded-2xl border border-line bg-mist/50 p-2">
                  <button
                    type="button"
                    aria-label={`${t("replaySavedSentence")}: ${sentenceText}`}
                    onClick={() => void speakCards(sentence.cards)}
                    className="min-h-12 flex-1 rounded-xl px-3 text-start text-base font-bold text-ink hover:bg-white"
                  >
                    🔊 {sentenceText}
                  </button>
                  {!focusLocked && (
                    <button
                      type="button"
                      aria-label={`${t("deleteSavedSentence")}: ${sentenceText}`}
                      onClick={() => removeSavedSentence(sentence.id)}
                      className="min-h-12 min-w-12 rounded-xl border-2 border-line text-xl font-bold text-coral hover:border-coral"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Quick Saved Phrases Strip */}
      {savedPhrases.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-ink/50">
            ★
          </span>

          {savedPhrases.map((p) => {
            const label = lang === "ur" ? p.ur : p.en;

            return (
              <div
                key={p.id}
                className="inline-flex shrink-0 items-center rounded-full border border-line bg-white shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => speakText(label, lang, rate)}
                  className="inline-flex min-h-12 items-center gap-1.5 ps-3 pe-2 text-xs font-bold text-ink hover:text-teal"
                >
                  <span aria-hidden>{p.emoji}</span>
                  <span>{label}</span>
                </button>
                {!focusLocked && (
                  <button
                    type="button"
                    aria-label={`${t("remove")}: ${label}`}
                    onClick={() => removeSavedPhrase(p.id)}
                    className="min-h-12 min-w-12 pe-2.5 ps-1 text-xs font-bold text-ink/40 hover:text-coral"
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Category Tabs & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={!q && cat === c.id}
              onClick={() => {
                setCat(c.id);
                setQuery("");
              }}
              className={`min-h-12 shrink-0 rounded-full border-2 px-4 py-2 text-sm font-bold transition sm:text-base ${
                !q && cat === c.id
                  ? "border-teal bg-teal text-white shadow-xs"
                  : "border-line bg-white hover:border-teal/50"
              }`}
            >
              {c.emoji} {lang === "ur" ? c.ur : c.en}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchCards")}
          aria-label={t("searchCards")}
          className="min-h-12 w-full rounded-full border-2 border-line bg-white px-4 py-2 text-sm font-bold focus:border-teal sm:w-56"
        />
      </div>

      {/* Main Cards Grid with Favourite Star Toggle */}
      <div className={`grid gap-3 ${gridClass}`}>
        {cards.map((c) => {
          const isFavourite = favourites.includes(c.id);
          const cardLabel = lang === "ur" ? c.ur : c.en;

          return (
            <div key={c.id} className="relative">
              <CardButton
                card={c}
                lang={lang}
                large={gridDensity === "beginner"}
                dualLanguage={dualLanguage}
                onClick={(card) => {
                  add(card);
                  speakText(lang === "ur" ? card.spokenUr ?? card.ur : card.spokenEn ?? card.en, lang, rate, card.audio?.[lang]);
                }}
              />
              {!focusLocked && (
                <button
                  type="button"
                  aria-label={`${isFavourite ? t("removeFavourite") : t("addFavourite")}: ${cardLabel}`}
                  aria-pressed={isFavourite}
                  onClick={() => toggleFavourite(c.id)}
                  className={`absolute end-1.5 top-1.5 z-[1] flex min-h-11 min-w-11 items-center justify-center rounded-full border-2 text-lg shadow-xs transition active:scale-95 ${
                    isFavourite ? "border-amber bg-amber text-ink" : "border-line bg-white/90 text-ink/45 hover:border-amber"
                  }`}
                >
                  <span aria-hidden>{isFavourite ? "★" : "☆"}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
