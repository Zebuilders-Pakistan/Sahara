import { CardButton } from "@/components/CardButton";
import { starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import { speakCards } from "@/lib/speak";
import { useSettings } from "@/store/settings";

// OWNER: @Alizay11eng. One tap speaks the whole feeling sentence ("I am feeling sad").
export function Feelings() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const cards = starterCards.filter((c) => c.category === "feelings");
  return (
    <div className="py-4">
      <h1 className="mb-4 text-3xl font-bold">{t("feelings")}</h1>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {cards.map((c) => (
          <CardButton key={c.id} card={c} lang={lang} onClick={(card) => speakCards([card])} />
        ))}
      </div>
    </div>
  );
}
