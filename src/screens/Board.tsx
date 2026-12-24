
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { speech } from "@/adapters";
import { CardButton } from "@/components/CardButton";
import { SentenceBar } from "@/components/SentenceBar";
import { Notice } from "@/components/ui";
import { categories, starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import type { CategoryId } from "@/logic/types";
import { speakText } from "@/lib/speak";
import { useActivity } from "@/store/activity";
import { useCustomCards } from "@/store/customCards";
import { useSentence } from "@/store/sentence";
import { useSettings } from "@/store/settings";

export function Board() {
  const t = useT();
  const { lang, rate, gridDensity, dualLanguage, set } = useSettings();
  const add = useSentence((s) => s.add);
  const custom = useCustomCards((s) => s.cards);
  const { savedPhrases, removeSavedPhrase } = useActivity();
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
        : "grid-cols-4 sm:grid-cols-6";

  return (
    <div className="space-y-4">
      <SentenceBar />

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
      {noUrdu && <Notice tone="warning">{t("noUrduVoice")}</Notice>}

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

                <button
                  type="button"
                  aria-label={`${t("remove")}: ${label}`}
                  onClick={() => removeSavedPhrase(p.id)}
                  className="min-h-12 min-w-12 pe-2.5 ps-1 text-xs font-bold text-ink/40 hover:text-coral"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}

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

      <div className={`grid gap-3 ${gridClass}`}>
        {cards.map((c) => (
          <CardButton
            key={c.id}
            card={c}
            lang={lang}
            large={gridDensity === "beginner"}
            dualLanguage={dualLanguage}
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
