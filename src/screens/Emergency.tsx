import { useState } from "react";
import { PageHeader } from "@/components/ui";
import { emergencyPhrases } from "@/data/starterCards";
import { useT } from "@/i18n";
import { speakText } from "@/lib/speak";
import { useSettings } from "@/store/settings";

// Must stay one tap, big, and work offline. Never add steps here.
export function Emergency() {
  const t = useT();
  const { lang, rate } = useSettings();
  const [activePhrase, setActivePhrase] = useState("");
  const isUr = lang === "ur";

  return (
    <div className="space-y-4 py-2">
      <PageHeader
        icon="🆘"
        title={t("emergency")}
        tone="danger"
        subtitle={
          isUr
            ? "فوری مدد کے لیے کوئی بھی بڑا سرخ بٹن ایک بار دبائیں۔"
            : "Tap any large red button once to speak aloud and show the message clearly."
        }
      />

      {activePhrase && (
        <div
          role="alert"
          className="rounded-3xl border-2 border-coral bg-white p-5 text-2xl font-bold text-coral shadow-md sm:text-3xl"
        >
          🔊 {activePhrase}
        </div>
      )}

      <div className="grid gap-3.5 sm:grid-cols-2">
        {emergencyPhrases.map((p) => {
          const text = isUr ? p.ur : p.en;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActivePhrase(text);
                speakText(text, lang, rate);
              }}
              className="flex min-h-24 items-center gap-4 rounded-3xl bg-coral p-6 text-start text-xl font-bold text-white shadow-md shadow-coral/20 transition hover:brightness-95 active:scale-[0.98] sm:text-2xl"
            >
              <span aria-hidden className="text-5xl">
                {p.emoji}
              </span>
              <span>{text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
