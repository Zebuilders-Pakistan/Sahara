
import { CheckboxField, LinkButton, PageHeader, Panel, RangeField, Segmented } from "@/components/ui";
import { useT } from "@/i18n";
import { useSettings } from "@/store/settings";

// OWNER: @yusra-ali10 (accessibility). Add: voice choice, reduce sounds, reduce motion, theme previews.
export function Settings() {
  const t = useT();
  const s = useSettings();

  return (
    <div className="mx-auto max-w-xl py-4">
      <PageHeader icon="⚙️" title={t("settings")} />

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

        <RangeField
          label={t("speed")}
          min={0.5}
          max={1.5}
          step={0.1}
          value={s.rate}
          onChange={(rate) => s.set({ rate })}
        />

        <RangeField
          label={t("textSize")}
          min={1}
          max={1.6}
          step={0.1}
          value={s.fontScale}
          onChange={(fontScale) => s.set({ fontScale })}
        />

        <CheckboxField
          label={t("highContrast")}
          checked={s.highContrast}
          onChange={(highContrast) => s.set({ highContrast })}
        />

        <CheckboxField
          label="Speak it? Confirmation"
          checked={s.speakConfirmation}
          onChange={(speakConfirmation) => s.set({ speakConfirmation })}
        />
      </Panel>

      <div className="mt-6 flex flex-wrap gap-3">
        <LinkButton to="/caregiver" variant="secondary" icon="🧑‍🤝‍🧑">
          {t("caregiver")}
        </LinkButton>

        <LinkButton to="/login" variant="secondary" icon="🔑">
          {t("login")}
        </LinkButton>
      </div>
    </div>
  );
}
