import { PageHeader } from "@/components/ui";
import { emergencyPhrases } from "@/data/starterCards";
import { useT } from "@/i18n";
import { speakText } from "@/lib/speak";
import { useSettings } from "@/store/settings";

// OWNER: @Alizay11eng. Must stay one tap, big, and work offline. Never add steps here.
export function Emergency() {
  const t = useT();
  const { lang, rate } = useSettings();
  return (
    <div className="py-4">
      <PageHeader icon="🆘" title={t("emergency")} tone="danger" />
      <div className="grid gap-3 sm:grid-cols-2">
        {emergencyPhrases.map((p) => {
          const text = lang === "ur" ? p.ur : p.en;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => speakText(text, lang, rate)}
              className="flex items-center gap-4 rounded-2xl bg-coral p-6 text-start text-2xl font-bold text-white active:scale-95"
            >
              <span aria-hidden className="text-5xl">
                {p.emoji}
              </span>
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
