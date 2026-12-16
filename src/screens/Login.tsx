import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Notice } from "@/components/ui";
import { useT } from "@/i18n";
import { useAuth, type UserRole } from "@/store/auth";
import { useSettings } from "@/store/settings";

export function Login() {
  const t = useT();
  const nav = useNavigate();
  const loc = useLocation();
  const { lang, set: setSettings } = useSettings();
  const { user, signInDemo, signIn, register, signOut } = useAuth();

  const [mode, setMode] = useState<"login" | "register">(loc.pathname === "/register" ? "register" : "login");
  useEffect(() => {
    setMode(loc.pathname === "/register" ? "register" : "login");
  }, [loc.pathname]);

  const [form, setForm] = useState({
    name: "",
    email: "caregiver@sahaara.org",
    password: "demo1234",
    role: "caregiver" as UserRole,
  });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setError("");
    if (next === "register" && form.email === "caregiver@sahaara.org") {
      setForm({ name: "", email: "", password: "", role: "caregiver" });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (mode === "login") {
        signIn(form.email, form.password);
      } else {
        register({ name: form.name, email: form.email, password: form.password, role: form.role });
      }
      nav("/dashboard");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDemo = (preset: "caregiver" | "therapist") => {
    signInDemo(preset);
    nav("/dashboard");
  };

  return (
    <div className="sky-hero-bg flex min-h-dvh flex-col">
      {/* Top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="inline-flex items-center gap-2.5 text-xl font-bold text-ink">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal text-lg font-bold text-white shadow-sm">
            S
          </span>
          <span>{t("appName")}</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSettings({ lang: lang === "en" ? "ur" : "en" })}
            className="min-h-11 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-ink shadow-xs transition hover:border-teal"
          >
            {lang === "en" ? "اردو" : "English"}
          </button>
          <Link
            to="/dashboard"
            className="min-h-11 inline-flex items-center rounded-full bg-ink px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-ink/90"
          >
            {t("openDashboard")}
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="grid w-full gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          {/* Left brand & demo highlight column */}
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-3.5 py-1.5 text-sm font-bold text-teal shadow-xs">
              ✨ {lang === "ur" ? "دو لسانی اور آف لائن معاون رابطہ" : "Bilingual & Offline-First AAC Workspace"}
            </span>
            <h1 className="text-3xl font-bold leading-tight text-ink sm:text-4xl">
              {lang === "ur"
                ? "اپنے نگہبان اور رابطہ ڈیش بورڈ میں خوش آمدید"
                : "Sign in to your SAHAARA Caregiver & AAC Workspace"}
            </h1>
            <p className="text-lg text-ink/75">
              {lang === "ur"
                ? "پروفائلز، اپنی تصویر والے کارڈز، روزانہ کا معمول اور فوری جملے منظم کریں۔ ڈیمو اکاؤنٹ ایک کلک میں کام کرتا ہے۔"
                : "Manage communicator profiles, custom photo cards, daily routines, and bilingual speech settings — or jump right in with a one-click demo account."}
            </p>

            {/* 1-Click Instant Demo Accounts Card */}
            <div className="rounded-3xl border border-sky-200/90 bg-white/90 p-5 shadow-lg shadow-sky-900/5 backdrop-blur">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-ink">⚡ {t("demoLoginTitle")}</h2>
                <span className="rounded-full bg-amber/25 px-2.5 py-0.5 text-xs font-bold text-ink">1-Click Demo</span>
              </div>
              <p className="mb-4 text-sm text-ink/70">{t("demoLoginSub")}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleDemo("caregiver")}
                  className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-teal/30 bg-mist/70 p-3 text-start transition hover:border-teal hover:bg-white active:scale-[0.98]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal text-base font-bold text-white">
                    AT
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-ink">{t("demoCaregiver")}</span>
                    <span className="block truncate text-xs text-ink/65">Amina Tariq · Parent</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemo("therapist")}
                  className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-royal/25 bg-mist/70 p-3 text-start transition hover:border-royal hover:bg-white active:scale-[0.98]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-royal text-base font-bold text-white">
                    BA
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-ink">{t("demoTherapist")}</span>
                    <span className="block truncate text-xs text-ink/65">Dr. Bilal · Clinic</span>
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right auth form card */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-sky-950/5 sm:p-8">
            {user && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-c-action/45 p-3.5 text-sm font-bold">
                <span>
                  ✓ {lang === "ur" ? `لاگ اِن بطور ${user.name}` : `Signed in as ${user.name}`}
                </span>
                <div className="flex gap-2">
                  <Link to="/dashboard" className="rounded-lg bg-teal px-3 py-1.5 text-xs text-white">
                    {t("dashboard")}
                  </Link>
                  <button type="button" onClick={signOut} className="rounded-lg border border-ink/20 bg-white px-3 py-1.5 text-xs">
                    {t("logout")}
                  </button>
                </div>
              </div>
            )}

            {/* Mode Tabs */}
            <div role="tablist" className="mb-6 grid grid-cols-2 rounded-2xl bg-mist p-1">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => switchMode("login")}
                className={`min-h-11 rounded-xl text-base font-bold transition ${
                  mode === "login" ? "bg-white text-ink shadow-xs" : "text-ink/65 hover:text-ink"
                }`}
              >
                {t("login")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => switchMode("register")}
                className={`min-h-11 rounded-xl text-base font-bold transition ${
                  mode === "register" ? "bg-white text-ink shadow-xs" : "text-ink/65 hover:text-ink"
                }`}
              >
                {t("register")}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  <label className="block">
                    <span className="mb-1 block text-sm font-bold text-ink">{t("name")}</span>
                    <input
                      className="min-h-12 w-full rounded-xl border-2 border-line bg-white px-3.5 py-2.5 text-base focus:border-teal"
                      placeholder={lang === "ur" ? "مثال: آمنہ طارق" : "e.g. Amina Tariq"}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-bold text-ink">{t("roleLabel")}</span>
                    <select
                      className="min-h-12 w-full rounded-xl border-2 border-line bg-white px-3.5 py-2.5 text-base focus:border-teal"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                    >
                      <option value="caregiver">{t("roleCaregiver")}</option>
                      <option value="therapist">{t("roleTherapist")}</option>
                      <option value="family">{t("roleFamily")}</option>
                    </select>
                  </label>
                </>
              )}

              <label className="block">
                <span className="mb-1 block text-sm font-bold text-ink">{t("email")}</span>
                <input
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="min-h-12 w-full rounded-xl border-2 border-line bg-white px-3.5 py-2.5 text-base focus:border-teal"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-bold text-ink">{t("password")}</span>
                <div className="relative flex items-center">
                  <input
                    type={showPw ? "text" : "password"}
                    dir="ltr"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    minLength={mode === "login" ? 4 : 6}
                    placeholder="••••••••"
                    className="min-h-12 w-full rounded-xl border-2 border-line bg-white px-3.5 py-2.5 pe-16 text-base focus:border-teal"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute end-2 rounded-lg px-2.5 py-1.5 text-xs font-bold text-ink/70 hover:bg-mist"
                  >
                    {showPw ? (lang === "ur" ? "چھپائیں" : "Hide") : lang === "ur" ? "دکھائیں" : "Show"}
                  </button>
                </div>
              </label>

              {error && <Notice tone="error">{error}</Notice>}

              <button
                type="submit"
                className="min-h-12 w-full rounded-2xl bg-royal px-6 py-3.5 text-lg font-bold text-white shadow-md shadow-royal/20 transition hover:bg-royal-dark active:scale-[0.99]"
              >
                {mode === "login" ? t("login") : t("register")}
              </button>
            </form>

            <div className="mt-5 border-t border-line pt-4 text-center">
              <Link
                to="/dashboard"
                className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-teal hover:underline"
              >
                💬 {t("continueGuest")} →
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
