import { Button, CheckboxField, LinkButton, PageHeader, Panel, RangeField, Segmented } from "@/components/ui";
import { useT } from "@/i18n";
import { speakText } from "@/lib/speak";
import { useAuth } from "@/store/auth";
import { useSettings } from "@/store/settings";

export function Settings() {
  const t = useT();
  const s = useSettings();
  const user = useAuth((st) => st.user);
  const isUr = s.lang === "ur";

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-2">
      <PageHeader
        icon="⚙️"
        title={t("settings")}
        subtitle={
          isUr
            ? "زبان، بولنے کی رفتار، متن کا سائز اور نمایاں رنگ اپنی سہولت کے مطابق منتخب کریں۔"
            : "Customise language, speech speed, text scaling, and high-contrast display."
        }
      />

      <Panel className="space-y-8">
        <Segmented
          label={t("language")}
          value={s.lang}
          onChange={(lang) => s.set({ lang })}
          options={[
            { value: "en", label: "English" },
            { value: "ur", label: "اردو" },
          ]}
        />

        <div className="space-y-3">
          <RangeField label={t("speed")} min={0.5} max={1.5} step={0.1} value={s.rate} onChange={(rate) => s.set({ rate })} />
          <Button
            variant="secondary"
            size="sm"
            icon="🔊"
            onClick={() =>
              speakText(
                isUr ? "ہر آواز سنے جانے کے لائق ہے۔" : "Every voice deserves to be heard.",
                s.lang,
                s.rate,
              )
            }
          >
            {t("testVoice")}
          </Button>
        </div>

        <RangeField label={t("textSize")} min={1} max={1.6} step={0.1} value={s.fontScale} onChange={(fontScale) => s.set({ fontScale })} />
        <CheckboxField label={t("highContrast")} checked={s.highContrast} onChange={(highContrast) => s.set({ highContrast })} />
      </Panel>

      <div className="flex flex-wrap gap-3">
        <LinkButton to="/caregiver" variant="secondary" icon="🧑‍🤝‍🧑">
          {t("caregiver")}
        </LinkButton>
        <LinkButton to="/login" variant="secondary" icon="🔑">
          {user ? `${user.name} · ${t("account")}` : t("login")}
        </LinkButton>
      </div>
    </div>
  );
}
