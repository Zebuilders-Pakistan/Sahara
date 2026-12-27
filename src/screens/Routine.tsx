import { useState } from "react";
import { Button, Notice, PageHeader, Panel, TextField } from "@/components/ui";
import { useT } from "@/i18n";
import { speakText } from "@/lib/speak";
import { useRoutine } from "@/store/routine";
import { useSettings } from "@/store/settings";
import { useFocusLock } from "@/store/focusLock";

// OWNER: Member 7 (content, testing & routines). Picture schedule saved on the device.
const emptyStep = { emoji: "⭐", en: "", ur: "" };

export function Routine() {
  const t = useT();
  const { lang, rate } = useSettings();
  const { steps, done, toggle, resetDay, add, remove, move } = useRoutine();
  const focusLocked = useFocusLock((s) => s.locked);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyStep);

  const finished = steps.filter((s) => done.includes(s.id)).length;
  const pct = steps.length ? Math.round((finished / steps.length) * 100) : 0;

  const addStep = (e: React.FormEvent) => {
    e.preventDefault();
    const en = form.en.trim();
    const ur = form.ur.trim();
    if (!en && !ur) return;
    add({ emoji: form.emoji.trim() || "⭐", en: en || ur, ur: ur || en });
    setForm(emptyStep);
  };

  return (
    <div className="py-4">
      <PageHeader
        icon="📅"
        title={t("routine")}
        subtitle={t("routineIntro")}
        actions={!focusLocked && (
          <>
            {!editing && (
              <Button variant="secondary" icon="↺" onClick={resetDay} disabled={!finished}>
                {t("resetDay")}
              </Button>
            )}
            <Button variant={editing ? "primary" : "secondary"} icon={editing ? "✔️" : "✏️"} onClick={() => setEditing(!editing)}>
              {editing ? t("finish") : t("edit")}
            </Button>
          </>
        )}
      />

      <div className="mb-4">
        <div className="mb-1 flex justify-between text-base font-bold">
          <span>
            {finished} / {steps.length} {t("completed")}
          </span>
          <span>{pct}%</span>
        </div>
        <div className="h-4 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={finished}>
          <div className="h-full rounded-full bg-teal transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {steps.length > 0 && finished === steps.length && !editing && (
        <div className="mb-4">
          <Notice tone="success">🎉 {t("allDone")}</Notice>
        </div>
      )}

      <ol className="space-y-3">
        {steps.map((s, i) => {
          const isDone = done.includes(s.id);
          const label = lang === "ur" ? s.ur : s.en;
          return (
            <li key={s.id} className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-2 ${isDone ? "border-teal/40 opacity-70" : "border-line"}`}>
              <span className="w-8 text-center text-lg font-bold opacity-60">{i + 1}</span>
              <button
                type="button"
                onClick={() => speakText(label, lang, rate)}
                className="flex min-h-14 flex-1 items-center gap-3 rounded-xl p-2 text-start active:scale-[0.98]"
              >
                <span aria-hidden className="text-4xl">
                  {s.emoji}
                </span>
                <span className={`text-xl font-bold ${isDone ? "line-through" : ""}`}>{label}</span>
              </button>
              {editing && !focusLocked ? (
                <div className="flex gap-1">
                  <Button size="sm" variant="secondary" aria-label={t("moveUp")} disabled={i === 0} onClick={() => move(s.id, -1)}>
                    ↑
                  </Button>
                  <Button size="sm" variant="secondary" aria-label={t("moveDown")} disabled={i === steps.length - 1} onClick={() => move(s.id, 1)}>
                    ↓
                  </Button>
                  <Button size="sm" variant="danger" aria-label={`${t("remove")}: ${label}`} onClick={() => remove(s.id)}>
                    🗑️
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  aria-pressed={isDone}
                  aria-label={`${isDone ? t("markNotDone") : t("markDone")}: ${label}`}
                  onClick={() => toggle(s.id)}
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 text-2xl font-bold ${
                    isDone ? "border-teal bg-teal text-white" : "border-ink/30 bg-white"
                  }`}
                >
                  {isDone ? "✓" : ""}
                </button>
              )}
            </li>
          );
        })}
      </ol>

      {editing && !focusLocked && (
        <Panel as="form" onSubmit={addStep} className="mt-6 space-y-4">
          <h2 className="text-2xl font-bold">{t("addStep")}</h2>
          <div className="grid gap-4 sm:grid-cols-[8rem_1fr_1fr]">
            <TextField label={t("picture")} value={form.emoji} maxLength={4} onChange={(e) => setForm({ ...form, emoji: e.target.value })} />
            <TextField label={t("stepEn")} value={form.en} dir="ltr" lang="en" onChange={(e) => setForm({ ...form, en: e.target.value })} />
            <TextField label={t("stepUr")} value={form.ur} dir="rtl" lang="ur" onChange={(e) => setForm({ ...form, ur: e.target.value })} />
          </div>
          <Button type="submit" icon="➕" disabled={!form.en.trim() && !form.ur.trim()}>
            {t("addStep")}
          </Button>
        </Panel>
      )}
    </div>
  );
}
