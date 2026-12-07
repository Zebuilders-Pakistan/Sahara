import { useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useT } from "@/i18n";
import { useSettings } from "@/store/settings";

const nav = [
  { to: "/", key: "home", icon: "🏠" },
  { to: "/board", key: "board", icon: "💬" },
  { to: "/feelings", key: "feelings", icon: "😊" },
  { to: "/voice", key: "voice", icon: "🎙️" },
  { to: "/settings", key: "settings", icon: "⚙️" },
] as const;

export function AppShell() {
  const t = useT();
  const { lang, set, fontScale, highContrast } = useSettings();

  // Language, direction (Urdu is right-to-left), text size and contrast
  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = lang === "ur" ? "rtl" : "ltr";
    el.style.fontSize = `${16 * fontScale}px`;
    el.dataset.theme = highContrast ? "hc" : "";
  }, [lang, fontScale, highContrast]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4">
      <header className="flex items-center justify-between py-3">
        <NavLink to="/" className="text-2xl font-bold text-teal">
          {t("appName")}
        </NavLink>
        <div className="flex items-center gap-2">
          <NavLink to="/emergency" className="rounded-full bg-coral px-4 py-2 text-base font-bold text-white">
            🆘 {t("emergency")}
          </NavLink>
          <button
            type="button"
            onClick={() => set({ lang: lang === "en" ? "ur" : "en" })}
            className="rounded-full border-2 border-ink/30 bg-white px-4 py-2 text-base font-bold"
            aria-label={t("language")}
          >
            {lang === "en" ? "اردو" : "English"}
          </button>
        </div>
      </header>

      <main className="flex-1 pb-28">
        <Outlet />
      </main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-line bg-white pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto flex max-w-5xl">
          {nav.map((n) => (
            <li key={n.to} className="flex-1">
              <NavLink
                to={n.to}
                end={n.to === "/"}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 py-2 text-sm font-bold ${isActive ? "text-teal" : "text-ink/70"}`
                }
              >
                <span aria-hidden className="text-2xl">
                  {n.icon}
                </span>
                {t(n.key)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
