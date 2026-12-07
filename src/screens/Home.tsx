import { CardButton } from "@/components/CardButton";
import { LinkButton, Notice, Section, Tile } from "@/components/ui";
import { starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import { speakCards } from "@/lib/speak";
import { useProfiles } from "@/store/profiles";
import { useSettings } from "@/store/settings";

// OWNER: @Alizay11eng (card experience)
const quick = ["yes", "no", "help", "thanks", "please", "more"].map((id) => starterCards.find((c) => c.id === id)!);

export function Home() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const active = useProfiles((s) => s.profiles.find((p) => p.id === s.activeId));
  return (
    <div className="space-y-10 py-4">
      <section className="rounded-3xl bg-teal p-6 text-white sm:p-10">
        {active && <p className="mb-2 text-lg font-bold opacity-90">👋 {active.name}</p>}
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">{t("tagline")}</h1>
        <LinkButton to="/board" variant="speak" size="lg" icon="💬" className="mt-6">
          {t("startTalking")}
        </LinkButton>
      </section>

      <Section title={t("quickPhrases")}>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {quick.map((c) => (
            <CardButton key={c.id} card={c} lang={lang} onClick={(card) => speakCards([card])} />
          ))}
        </div>
      </Section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile to="/my-cards" icon="🖼️" title={t("myCards")} description={t("myCardsDesc")} />
        <Tile to="/routine" icon="📅" title={t("routine")} description={t("routineDesc")} />
        <Tile to="/sign" icon="🤟" title={t("sign")} description={t("signDesc")} />
        <Tile to="/caregiver" icon="🧑‍🤝‍🧑" title={t("caregiver")} description={t("caregiverDesc")} />
      </section>

      <Notice>{t("guestNote")}</Notice>
    </div>
  );
}
