import { useState } from "react";
import { Link } from "react-router-dom";
import { IconCards, IconTalk, IconVolume } from "@/components/SidebarIcons";
import { categories, starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import { speakCards, speakText } from "@/lib/speak";
import { useActivity } from "@/store/activity";
import { useAuth } from "@/store/auth";
import { useCustomCards } from "@/store/customCards";
import { useProfiles } from "@/store/profiles";
import { useRoutine } from "@/store/routine";
import { useSettings } from "@/store/settings";

const quickIds = ["yes", "no", "water", "help", "thanks", "please"];
const quickCards = quickIds.map((id) => starterCards.find((c) => c.id === id)!).filter(Boolean);

export function Dashboard() {
  const t = useT();
  const { lang, rate, set: setSettings } = useSettings();
  const user = useAuth((s) => s.user);
  const customCards = useCustomCards((s) => s.cards);
  const { steps, done, toggle } = useRoutine();
  const { profiles, activeId, add: addProfile, setActive } = useProfiles();
  const { spokenCount, recent, savedPhrases } = useActivity();

  const [tab, setTab] = useState<"saved" | "recent">("saved");
  const [quickProfileName, setQuickProfileName] = useState("");

  const isUr = lang === "ur";
  const activeProfile = profiles.find((p) => p.id === activeId);
  const finishedSteps = steps.filter((s) => done.includes(s.id)).length;
  const routinePct = steps.length ? Math.round((finishedSteps / steps.length) * 100) : 0;
  const allCards = [...starterCards, ...customCards];
  const totalVocab = allCards.length;

  // Weekly communication activity baseline + live session phrases
  const weeklyTotal = 142 + spokenCount;

  // Semi-circle SVG arc math (radius 72, circumference of half circle = pi * 72 ≈ 226.2)
  const arcLen = Math.PI * 72;
  const arcOffset = arcLen - (arcLen * routinePct) / 100;

  const handleQuickAddProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickProfileName.trim()) return;
    addProfile(quickProfileName.trim(), lang);
    setQuickProfileName("");
  };

  return (
    <div className="space-y-6">
      {/* Top SaaS Page Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{t("dashboard")}</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {t("offlineReady")}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {user
              ? `${t("welcomeBack")}, ${user.name} · `
              : activeProfile
                ? `${t("communicatingAs")}: ${activeProfile.name} · `
                : ""}
            {isUr
              ? "رابطے کی سرگرمی، روزانہ معمول اور فوری جملوں کا مکمل جائزہ۔"
              : "Overview of bilingual speech activity, daily routine progress, and communicator profiles."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/my-cards"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-2xs transition hover:border-royal/40 hover:bg-slate-50"
          >
            <IconCards width={16} height={16} />
            <span>+ {t("newCard")}</span>
          </Link>
          <Link
            to="/board"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-royal px-4 py-2 text-sm font-bold text-white shadow-md shadow-royal/20 transition hover:bg-royal-dark active:scale-[0.98]"
          >
            <IconTalk width={16} height={16} />
            <span>{t("startTalking")}</span>
          </Link>
        </div>
      </div>

      {/* Row 1: SaaSly-style Analytics Area Chart + Radial Donut Gauge + Vocabulary Breakdown */}
      <section aria-label="Analytics overview" className="grid gap-5 lg:grid-cols-12">
        {/* Card 1: Smooth Area Chart Card ("Analytics Overview" style from screenshot) */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgb(15,23,42,0.03)] lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t("phrasesSpoken")}</p>
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <span className="text-3xl font-bold tracking-tight text-slate-900">{weeklyTotal}</span>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-600">
                  ▲ +{12 + spokenCount}% {isUr ? "اس ہفتے" : "this week"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                {spokenCount} {isUr ? "جملے اس سیشن میں بولے گئے" : "spoken in current session"}
              </p>
            </div>
            <span className="rounded-xl bg-indigo-950 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
              {lang === "ur" ? "اردو + EN" : "EN + اردو"}
            </span>
          </div>

          {/* Smooth SVG Area Sparkline Chart */}
          <div className="mt-4 pt-2">
            <svg viewBox="0 0 320 110" className="h-28 w-full overflow-visible" role="img" aria-label="Weekly speech activity chart">
              <defs>
                <linearGradient id="sahaaraArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Subtle horizontal grid lines */}
              <line x1="0" y1="25" x2="320" y2="25" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="60" x2="320" y2="60" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="95" x2="320" y2="95" stroke="#f1f5f9" strokeWidth="1" />

              {/* Area fill */}
              <path
                d="M 4 86 C 36 82, 52 58, 84 62 C 116 66, 136 38, 168 44 C 200 50, 220 22, 254 26 C 278 29, 296 14, 316 12 L 316 102 L 4 102 Z"
                fill="url(#sahaaraArea)"
              />
              {/* Smooth stroke curve */}
              <path
                d="M 4 86 C 36 82, 52 58, 84 62 C 116 66, 136 38, 168 44 C 200 50, 220 22, 254 26 C 278 29, 296 14, 316 12"
                fill="none"
                stroke="#4f46e5"
                strokeWidth="2.75"
                strokeLinecap="round"
              />
              {/* Highlighted active point */}
              <circle cx="254" cy="26" r="7" fill="#4f46e5" fillOpacity="0.16" />
              <circle cx="254" cy="26" r="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.5" />
            </svg>
            <div className="mt-1 flex justify-between px-1 text-[11px] font-bold text-slate-400" dir="ltr">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span className="text-royal">Today</span>
            </div>
          </div>
        </div>

        {/* Card 2: Semi-Circle Radial Donut Gauge ("$48,900" gauge style from screenshot hero) */}
        <div className="flex flex-col items-center justify-between rounded-3xl border border-slate-200/80 bg-white p-5 text-center shadow-[0_8px_30px_rgb(15,23,42,0.03)] lg:col-span-3">
          <div className="w-full text-start">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t("routineProgress")}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              {finishedSteps} / {steps.length} {t("completed")}
            </p>
          </div>

          {/* Semi-circle radial gauge */}
          <div className="relative my-2 flex items-center justify-center">
            <svg viewBox="0 0 180 108" className="w-44 overflow-visible" aria-hidden>
              <defs>
                <linearGradient id="sahaaraGauge" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="55%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#1b7f79" />
                </linearGradient>
              </defs>
              {/* Track */}
              <path
                d="M 18 92 A 72 72 0 0 1 162 92"
                fill="none"
                stroke="#eef2ff"
                strokeWidth="14"
                strokeLinecap="round"
              />
              {/* Progress */}
              <path
                d="M 18 92 A 72 72 0 0 1 162 92"
                fill="none"
                stroke="url(#sahaaraGauge)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={arcLen}
                strokeDashoffset={arcOffset}
              />
            </svg>
            <div className="absolute bottom-2 text-center">
              <span className="block text-3xl font-bold tracking-tight text-slate-900">{routinePct}%</span>
              <span className="block text-[11px] font-bold text-slate-400">
                {isUr ? "آج کا ہدف" : "Daily Schedule"}
              </span>
            </div>
          </div>

          <Link
            to="/routine"
            className="inline-flex min-h-9 w-full items-center justify-center rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-royal ring-1 ring-slate-200/70 transition hover:bg-indigo-50"
          >
            {isUr ? "معمول اپڈیٹ کریں ←" : "Open Daily Routine →"}
          </Link>
        </div>

        {/* Card 3: Vocabulary Distribution & Voice Readiness */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgb(15,23,42,0.03)] lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t("vocabularyCards")}</p>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-royal">
                +{customCards.length} {isUr ? "ذاتی" : "custom"}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-slate-900">{totalVocab}</span>
              <span className="text-xs font-bold text-slate-400">
                {isUr ? "دو لسانی کارڈز تیار" : "bilingual cards active"}
              </span>
            </div>

            {/* Segmented category bar */}
            <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-slate-100 gap-0.5">
              <div className="bg-sky-400" style={{ width: "24%" }} />
              <div className="bg-amber" style={{ width: "20%" }} />
              <div className="bg-royal" style={{ width: "16%" }} />
              <div className="bg-teal" style={{ width: "16%" }} />
              <div className="bg-pink-400" style={{ width: "24%" }} />
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
              {categories.slice(0, 4).map((c) => {
                const count = allCards.filter((card) => card.category === c.id).length;
                return (
                  <div key={c.id} className="flex items-center justify-between rounded-xl bg-slate-50/90 px-2.5 py-1.5">
                    <span className="truncate font-bold text-slate-600">
                      {c.emoji} {isUr ? c.ur : c.en}
                    </span>
                    <span className="font-bold text-slate-900">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="font-bold text-slate-500">
              {isUr ? `رفتار: ${rate.toFixed(1)}×` : `Voice speed: ${rate.toFixed(1)}×`}
            </span>
            <Link to="/settings" className="font-bold text-royal hover:underline">
              {t("settings")} →
            </Link>
          </div>
        </div>
      </section>

      {/* Row 2: Instant One-Tap Quick Phrases Strip */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgb(15,23,42,0.03)]">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">{t("quickPhrases")}</h2>
            <p className="text-xs text-slate-400">
              {isUr ? "ایک بار دبائیں — فوراً بلند آواز میں بولے گا" : "One tap speaks immediately in your active language"}
            </p>
          </div>
          <Link to="/board" className="text-xs font-bold text-royal hover:underline">
            {isUr ? "مکمل ٹاک بورڈ کھولیں ←" : "Open Full Talk Board →"}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {quickCards.map((c) => {
            const label = isUr ? c.ur : c.en;
            const sub = isUr ? c.en : c.ur;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => speakCards([c])}
                className="group flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3 text-start transition hover:border-royal/40 hover:bg-indigo-50/40 hover:shadow-xs active:scale-[0.98]"
              >
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-2xs ring-1 ring-slate-200/60">
                  {c.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-slate-900">{label}</span>
                  <span className="block truncate text-xs text-slate-400">{sub}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Row 3: SaaS Table Card ("Order & Transaction Insights" style) + Profiles & Schedule ("User Management System" style) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Saved & Recent Phrases Insights Table */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgb(15,23,42,0.03)] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">{t("savedPhrases")}</h2>
              <p className="text-xs text-slate-400">
                {isUr ? "پسندیدہ اور حال ہی میں بولے گئے جملے" : "Saved bilingual sentences & live speech log"}
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setTab("saved")}
                className={`rounded-lg px-3 py-1.5 transition ${tab === "saved" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"}`}
              >
                {isUr ? "محفوظ جملے" : "Saved"} ({savedPhrases.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("recent")}
                className={`rounded-lg px-3 py-1.5 transition ${tab === "recent" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"}`}
              >
                {isUr ? "حالیہ" : "Recent"} ({recent.length})
              </button>
            </div>
          </div>

          {tab === "saved" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="pb-2.5 text-start">{isUr ? "جملہ" : "Phrase"}</th>
                    <th className="hidden pb-2.5 text-start sm:table-cell">{isUr ? "دوسری زبان" : "Translation"}</th>
                    <th className="pb-2.5 text-start">{isUr ? "حالت" : "Status"}</th>
                    <th className="pb-2.5 text-end">{isUr ? "آواز" : "Action"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {savedPhrases.slice(0, 6).map((p) => {
                    const primary = isUr ? p.ur : p.en;
                    const secondary = isUr ? p.en : p.ur;
                    return (
                      <tr key={p.id} className="group hover:bg-slate-50/70">
                        <td className="py-3 pe-3">
                          <div className="flex items-center gap-2.5">
                            <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-base">
                              {p.emoji}
                            </span>
                            <span className="font-bold text-slate-800">{primary}</span>
                          </div>
                        </td>
                        <td className="hidden py-3 pe-3 text-xs font-bold text-slate-500 sm:table-cell">{secondary}</td>
                        <td className="py-3 pe-3">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {isUr ? "آف لائن" : "Ready"}
                          </span>
                        </td>
                        <td className="py-3 text-end">
                          <button
                            type="button"
                            onClick={() => speakText(primary, lang, rate)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-royal shadow-2xs transition hover:border-royal hover:bg-indigo-50"
                          >
                            <IconVolume width={14} height={14} />
                            <span>{t("speak")}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : recent.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-sm text-slate-500">
              {t("noRecentPhrases")}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-800">{r.text}</p>
                    <p className="text-[11px] font-bold text-slate-400">
                      {r.lang === "ur" ? "اردو" : "English"} · {new Date(r.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(r.text, r.lang, rate)}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-royal hover:bg-indigo-50"
                  >
                    <IconVolume width={14} height={14} />
                    <span>{t("repeat")}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Right Column: User Management System style Profiles + Daily Schedule */}
        <div className="space-y-5 lg:col-span-5">
          {/* Communicator Profiles Card (matches screenshot's "User Management System" card) */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgb(15,23,42,0.03)]">
            <div className="mb-3.5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">{t("profiles")}</h2>
                <p className="text-xs text-slate-400">
                  {isUr ? "ایک کلک میں صارف تبدیل کریں" : "Switch active communicator profile"}
                </p>
              </div>
              <Link to="/caregiver" className="text-xs font-bold text-royal hover:underline">
                {t("caregiver")} →
              </Link>
            </div>

            <div className="space-y-2">
              {profiles.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 p-3 text-xs text-slate-500">{t("noProfiles")}</p>
              ) : (
                profiles.map((p, idx) => {
                  const active = p.id === activeId;
                  const avatarColors = [
                    "bg-indigo-100 text-royal",
                    "bg-emerald-100 text-teal",
                    "bg-amber-100 text-amber-800",
                    "bg-pink-100 text-pink-700",
                  ];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setActive(p.id);
                        setSettings({ lang: p.lang });
                      }}
                      className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-start transition ${
                        active
                          ? "border-royal/40 bg-indigo-50/50"
                          : "border-slate-100 bg-slate-50/60 hover:border-slate-200 hover:bg-white"
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarColors[idx % avatarColors.length]}`}
                        >
                          {p.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-slate-900">{p.name}</span>
                          <span className="block text-[11px] text-slate-400">
                            {p.lang === "ur" ? "Primary: اردو (RTL)" : "Primary: English"}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          active ? "bg-royal text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"
                        }`}
                      >
                        {active ? t("active") : isUr ? "منتخب کریں" : "Switch"}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Inline Quick-Add Profile */}
            <form onSubmit={handleQuickAddProfile} className="mt-3 flex gap-2">
              <input
                value={quickProfileName}
                onChange={(e) => setQuickProfileName(e.target.value)}
                placeholder={isUr ? "نیا پروفائل نام…" : "Quick add profile name…"}
                aria-label={t("profileName")}
                maxLength={40}
                className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:border-royal focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!quickProfileName.trim()}
                className="h-10 rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-40"
              >
                + {t("add")}
              </button>
            </form>
          </section>

          {/* Compact Today's Routine Checklist */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgb(15,23,42,0.03)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">{t("routine")}</h2>
              <Link to="/routine" className="text-xs font-bold text-royal hover:underline">
                {isUr ? "مکمل فہرست ←" : "All steps →"}
              </Link>
            </div>
            <ul className="space-y-2">
              {steps.slice(0, 4).map((s) => {
                const isDone = done.includes(s.id);
                const label = isUr ? s.ur : s.en;
                return (
                  <li
                    key={s.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 ${
                      isDone ? "border-slate-100 bg-slate-50/60 opacity-70" : "border-slate-200/75 bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => speakText(label, lang, rate)}
                      className="flex min-h-10 flex-1 items-center gap-2.5 text-start"
                    >
                      <span aria-hidden className="text-xl">
                        {s.emoji}
                      </span>
                      <span className={`text-sm font-bold text-slate-800 ${isDone ? "line-through" : ""}`}>{label}</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={isDone}
                      aria-label={`${isDone ? t("markNotDone") : t("markDone")}: ${label}`}
                      onClick={() => toggle(s.id)}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition ${
                        isDone ? "border-royal bg-royal text-white" : "border-slate-300 bg-white hover:border-royal"
                      }`}
                    >
                      {isDone ? "✓" : ""}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
