import { useState } from "react";
import { files, storage } from "@/adapters";
import { Badge, Button, ConfirmButton, EmptyState, LinkButton, Notice, PageHeader, Panel, Section, Segmented, TextField } from "@/components/ui";
import { useT } from "@/i18n";
import type { Lang } from "@/logic/types";
import { useActivity } from "@/store/activity";
import { useAuth } from "@/store/auth";
import { useCustomCards } from "@/store/customCards";
import { useProfiles } from "@/store/profiles";
import { useRoutine } from "@/store/routine";
import { useSettings } from "@/store/settings";

export function Caregiver() {
  const t = useT();
  const setSettings = useSettings((s) => s.set);
  const { user, signOut, signInDemo } = useAuth();
  const { profiles, activeId, add, remove, setActive } = useProfiles();
  const [name, setName] = useState("");
  const [lang, setLang] = useState<Lang>("en");
  const [notice, setNotice] = useState("");

  const langOptions = [
    { value: "en" as const, label: "English" },
    { value: "ur" as const, label: "اردو" },
  ];

  const addProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    add(name, lang);
    setName("");
  };

  const choose = (id: string, l: Lang) => {
    setActive(id);
    setSettings({ lang: l });
  };

  const exportData = () => {
    const data = {
      app: "SAHAARA",
      exportedAt: new Date().toISOString(),
      account: user,
      profiles: useProfiles.getState().profiles,
      customCards: useCustomCards.getState().cards,
      routine: useRoutine.getState().steps,
      savedPhrases: useActivity.getState().savedPhrases,
      settings: storage.get("settings", {}),
    };
    files.download(`sahaara-data-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2));
  };

  const deleteAll = () => {
    useProfiles.getState().clearAll();
    useCustomCards.getState().clearAll();
    useRoutine.getState().clearAll();
    useActivity.getState().clearHistory();
    setNotice(t("dataDeleted"));
  };

  return (
    <div className="space-y-8 py-2">
      <PageHeader icon="🧑‍🤝‍🧑" title={t("caregiver")} subtitle={t("caregiverIntro")} />

      <Section title={t("account")}>
        <Panel className="flex flex-wrap items-center justify-between gap-4">
          {user ? (
            <>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-royal text-lg font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-lg font-bold">{user.name}</p>
                    <Badge tone="amber">{user.isDemo ? "Demo" : user.role}</Badge>
                  </div>
                  <p className="text-sm text-ink/65">{user.email}</p>
                </div>
              </div>
              <Button variant="secondary" onClick={signOut}>
                {t("logout")}
              </Button>
            </>
          ) : (
            <>
              <p className="text-base font-bold text-ink/80">{t("guestMode")}</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => signInDemo("caregiver")}>
                  ⚡ {t("demoCaregiver")}
                </Button>
                <LinkButton to="/login">{t("login")}</LinkButton>
              </div>
            </>
          )}
        </Panel>
      </Section>

      <Section title={t("profiles")}>
        {profiles.length === 0 ? (
          <EmptyState icon="👤" message={t("noProfiles")} />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {profiles.map((p) => (
              <Panel as="li" key={p.id} className={`flex flex-wrap items-center gap-3 ${p.id === activeId ? "border-teal" : ""}`}>
                <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-c-people text-2xl font-bold">
                  {p.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xl font-bold">{p.name}</p>
                  <p className="text-base opacity-75">{p.lang === "ur" ? "اردو" : "English"}</p>
                </div>
                {p.id === activeId ? (
                  <Badge>{t("active")}</Badge>
                ) : (
                  <Button size="sm" onClick={() => choose(p.id, p.lang)}>
                    {t("useProfile")}
                  </Button>
                )}
                <ConfirmButton icon="🗑️" confirmText={t("areYouSure")} yesText={t("yes")} cancelText={t("cancel")} onConfirm={() => remove(p.id)}>
                  {t("remove")}
                </ConfirmButton>
              </Panel>
            ))}
          </ul>
        )}

        <Panel as="form" onSubmit={addProfile} className="mt-4 space-y-4">
          <h3 className="text-xl font-bold">{t("addProfile")}</h3>
          <TextField label={t("profileName")} value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} />
          <Segmented label={t("profileLang")} options={langOptions} value={lang} onChange={setLang} />
          <Button type="submit" icon="➕" disabled={!name.trim()}>
            {t("addProfile")}
          </Button>
        </Panel>
      </Section>

      <Section title={t("yourData")}>
        <Panel className="space-y-4">
          <p className="text-lg">{t("exportHint")}</p>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" icon="⬇️" onClick={exportData}>
              {t("exportData")}
            </Button>
            <ConfirmButton variant="danger" size="md" icon="🗑️" confirmText={t("areYouSure")} yesText={t("yes")} cancelText={t("cancel")} onConfirm={deleteAll}>
              {t("deleteAllData")}
            </ConfirmButton>
          </div>
          {notice && <Notice tone="success">{notice}</Notice>}
        </Panel>
      </Section>
    </div>
  );
}
