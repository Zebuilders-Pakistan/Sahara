import { useState } from "react";
import { photos } from "@/adapters";
import { CardButton } from "@/components/CardButton";
import { Button, ConfirmButton, EmptyState, Notice, PageHeader, Panel, Section, SelectField, TextField } from "@/components/ui";
import { categories } from "@/data/starterCards";
import { useT } from "@/i18n";
import type { CategoryId, Role } from "@/logic/types";
import { speakCards } from "@/lib/speak";
import { useCustomCards } from "@/store/customCards";
import { useSettings } from "@/store/settings";

// OWNER: @KhadijaMehmood05 (caregiver tools). Guest cards are saved on the device (storage adapter).
// Next: optional recorded voice, edit a card, sync with /api/cards after sign-in (@buildswithadnan).
const empty = { en: "", ur: "", category: "core" as CategoryId, role: "object" as Role, imageData: undefined as string | undefined };

export function MyCards() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const { cards, add, remove } = useCustomCards();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  const roles: { value: Role; label: string }[] = [
    { value: "object", label: t("roleObject") },
    { value: "verb", label: t("roleVerb") },
    { value: "subject", label: t("roleSubject") },
    { value: "modifier", label: t("roleModifier") },
    { value: "standalone", label: t("roleStandalone") },
  ];

  const pickPhoto = async () => {
    const img = await photos.pick();
    if (img) setForm((f) => ({ ...f, imageData: img }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const en = form.en.trim();
    const ur = form.ur.trim();
    if (!en && !ur) return setMessage({ tone: "error", text: t("cardNeedsWord") });
    add({ en: en || ur, ur: ur || en, category: form.category, role: form.role, imageData: form.imageData, emoji: "🖼️" });
    setForm(empty);
    setOpen(false);
    setMessage({ tone: "success", text: t("cardSaved") });
  };

  return (
    <div className="py-4">
      <PageHeader
        icon="🖼️"
        title={t("myCards")}
        subtitle={t("myCardsIntro")}
        actions={
          !open && (
            <Button icon="➕" onClick={() => (setOpen(true), setMessage(null))}>
              {t("newCard")}
            </Button>
          )
        }
      />

      {message && (
        <div className="mb-4">
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}

      {open && (
        <Panel as="form" onSubmit={submit} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold">{t("newCard")}</h2>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-mist">
              {form.imageData ? <img src={form.imageData} alt="" className="h-full w-full object-cover" /> : <span aria-hidden className="text-5xl">🖼️</span>}
            </div>
            <Button variant="secondary" icon="📷" onClick={pickPhoto}>
              {form.imageData ? t("changePhoto") : t("addPhoto")}
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label={t("wordEn")} value={form.en} onChange={(e) => setForm({ ...form, en: e.target.value })} dir="ltr" lang="en" />
            <TextField label={t("wordUr")} value={form.ur} onChange={(e) => setForm({ ...form, ur: e.target.value })} dir="rtl" lang="ur" />
            <SelectField
              label={t("category")}
              value={form.category}
              onChange={(category) => setForm({ ...form, category })}
              options={categories.map((c) => ({ value: c.id, label: `${c.emoji} ${lang === "ur" ? c.ur : c.en}` }))}
            />
            <SelectField label={t("wordType")} value={form.role} onChange={(role) => setForm({ ...form, role })} options={roles} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" icon="💾">
              {t("save")}
            </Button>
            <Button variant="secondary" onClick={() => (setOpen(false), setForm(empty), setMessage(null))}>
              {t("cancel")}
            </Button>
          </div>
        </Panel>
      )}

      <Section title={`${t("myCards")} (${cards.length})`}>
        {cards.length === 0 ? (
          <EmptyState icon="🃏" message={t("noCards")} />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {cards.map((c) => (
              <li key={c.id} className="flex flex-col gap-2 rounded-2xl border-2 border-line bg-white p-2">
                <CardButton card={c} lang={lang} onClick={(card) => speakCards([card])} />
                <ConfirmButton icon="🗑️" confirmText={t("areYouSure")} yesText={t("yes")} cancelText={t("cancel")} onConfirm={() => remove(c.id)}>
                  {t("remove")}
                </ConfirmButton>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
