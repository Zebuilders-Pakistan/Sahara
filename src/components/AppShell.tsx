import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  IconCards,
  IconDashboard,
  IconEmergency,
  IconFeelings,
  IconRoutine,
  IconSearch,
  IconSettings,
  IconSign,
  IconTalk,
  IconUsers,
  IconVoice,
} from "./SidebarIcons";
import { useT, type TKey } from "@/i18n";
import { Button } from "@/components/ui";
import { useAuth } from "@/store/auth";
import { useCustomCards } from "@/store/customCards";
import { useProfiles } from "@/store/profiles";
import { useRoutine } from "@/store/routine";
import { useSettings } from "@/store/settings";
import { FOCUS_ROUTES, useFocusLock } from "@/store/focusLock";
import { getCareCircle, useCareCircle } from "@/store/careCircle";
import { location } from "@/adapters";
import { api } from "@/lib/api";
import { FocusLockModal } from "./FocusLockModal";

interface NavItem {
  to: string;
  key: TKey;
  icon: ReactNode;
  badge?: string;
  danger?: boolean;
}

function LocationTracker({ profileId, canTrackLocation }: { profileId: string | null; canTrackLocation: boolean }) {
  const user = useAuth((state) => state.user);
  const cloudProfileId =
    user && !user.isDemo && profileId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(profileId)
      ? profileId
      : null;
  const circles = useCareCircle((state) => state.circles);
  const setHeartbeat = useCareCircle((state) => state.setHeartbeat);
  const setLocationConsented = useCareCircle((state) => state.setLocationConsented);
  const setLocationError = useCareCircle((state) => state.setLocationError);
  const setConsentVersion = useCareCircle((state) => state.setConsentVersion);
  const localCircle = getCareCircle(profileId, circles);
  const consented = localCircle.locationConsented;
  const consentVersion = localCircle.consentVersion;

  useEffect(() => {
    if (!profileId || !consented || !canTrackLocation) return;
    let lastSavedAt = 0;
    const reconcileConsent = async () => {
      if (!cloudProfileId) {
        setLocationConsented(profileId, false);
        return;
      }
      try {
        const status = await api<{
          consent_version: number;
          heartbeat: { consented: boolean } | null;
        }>(`/care-location?communicator_id=${cloudProfileId}`);
        setConsentVersion(profileId, status.consent_version);
        if (!status.heartbeat?.consented || status.consent_version !== consentVersion) {
          setLocationConsented(profileId, false);
        }
      } catch {
        setLocationConsented(profileId, false);
      }
    };
    const handle = location.watch(
      (point) => {
        const now = Date.now();
        if (now - lastSavedAt < 30_000) return;
        lastSavedAt = now;
        setHeartbeat(profileId, point);
        if (cloudProfileId) {
          void api<{ consent_version: number }>("/care-location", {
            method: "POST",
            body: JSON.stringify({
              communicator_id: cloudProfileId,
              consented: true,
              latitude: point.latitude,
              longitude: point.longitude,
              consent_version: consentVersion,
            }),
          }).then((result) => setConsentVersion(profileId, result.consent_version))
            .catch((error: unknown) => {
              setLocationError(profileId, error instanceof Error ? error.message : "Location could not be shared.");
              void reconcileConsent();
            });
        }
      },
      (error) => {
        setLocationConsented(profileId, false);
        setLocationError(profileId, error);
        if (cloudProfileId) {
          void api<{ consent_version: number }>("/care-location", {
            method: "POST",
            body: JSON.stringify({
              communicator_id: cloudProfileId,
              consented: false,
              consent_version: consentVersion,
            }),
          }).then((result) => setConsentVersion(profileId, result.consent_version)).catch(() => {
            void reconcileConsent();
          });
        }
      },
    );
    return () => handle.stop();
  }, [profileId, cloudProfileId, consented, consentVersion, canTrackLocation, setHeartbeat, setLocationConsented, setLocationError, setConsentVersion]);

  return null;
}

export function AppShell() {
  const t = useT();
  const loc = useLocation();
  const nav = useNavigate();
  const { lang, set } = useSettings();
  const { user, signOut } = useAuth();
  const customCount = useCustomCards((s) => s.cards.length);
  const { steps, done } = useRoutine();
  const activeProfile = useProfiles((s) => s.profiles.find((p) => p.id === s.activeId));
  const focusLocked = useFocusLock((s) => s.locked);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [topSearch, setTopSearch] = useState("");
  const [unlockOpen, setUnlockOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [loc.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const finishedSteps = steps.filter((s) => done.includes(s.id)).length;

  const groups: { titleKey: TKey; items: NavItem[] }[] = [
    {
      titleKey: "navOverview",
      items: [{ to: "/dashboard", key: "dashboard", icon: <IconDashboard /> }],
    },
    {
      titleKey: "navCommunicate",
      items: [
        { to: "/board", key: "board", icon: <IconTalk /> },
        { to: "/feelings", key: "feelings", icon: <IconFeelings /> },
        { to: "/emergency", key: "emergency", icon: <IconEmergency />, danger: true },
        { to: "/voice", key: "voice", icon: <IconVoice /> },
        { to: "/sign", key: "sign", icon: <IconSign />, badge: "v1.5" },
      ],
    },
    {
      titleKey: "navPersonalize",
      items: [
        { to: "/my-cards", key: "myCards", icon: <IconCards />, badge: customCount ? String(customCount) : undefined },
        { to: "/routine", key: "routine", icon: <IconRoutine />, badge: `${finishedSteps}/${steps.length}` },
        { to: "/caregiver", key: "caregiver", icon: <IconUsers /> },
        { to: "/settings", key: "settings", icon: <IconSettings /> },
      ],
    },
  ];

  const visibleGroups = focusLocked
    ? groups
        .map((group) => ({ ...group, items: group.items.filter((item) => FOCUS_ROUTES.includes(item.to as (typeof FOCUS_ROUTES)[number])) }))
        .filter((group) => group.items.length > 0)
    : groups;

  const submitTopSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = topSearch.trim();
    nav(q ? `/board?q=${encodeURIComponent(q)}` : "/board");
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-white">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-royal to-teal text-sm font-bold text-white shadow-sm shadow-royal/20">
            ✦
          </span>
          <div>
            <span className="block leading-none">{t("appName")}</span>
            <span className="mt-1 block text-[11px] font-bold text-slate-400">AAC Cloud & Offline</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label={t("closeMenu")}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-sm font-bold text-slate-500 lg:hidden"
        >
          ✕
        </button>
      </div>

      {/* Active communicator switcher */}
      <div className="px-4 pb-2">
        {focusLocked ? (
          <div className="rounded-2xl border border-amber/40 bg-amber/15 px-3 py-3 text-sm font-bold" role="status">
            🔒 {t("focusModeOn")}
          </div>
        ) : <Link
          to="/caregiver"
          className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3 py-2.5 transition hover:border-royal/40 hover:bg-white"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-royal">
            {activeProfile ? activeProfile.name.charAt(0).toUpperCase() : "G"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[11px] font-bold text-slate-400">{t("communicatingAs")}</span>
            <span className="block truncate text-xs font-bold text-slate-800">
              {activeProfile ? activeProfile.name : lang === "ur" ? "مہمان صارف" : "Guest Communicator"}
            </span>
          </span>
          <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-royal shadow-2xs ring-1 ring-slate-200/70">
            {lang === "ur" ? "اردو" : "EN"}
          </span>
        </Link>}
      </div>

      {/* Feature navigation groups */}
      <nav aria-label="Workspace features" className="flex-1 space-y-5 overflow-y-auto px-3.5 py-3">
        {visibleGroups.map((g) => (
          <div key={g.titleKey}>
            <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {t(g.titleKey)}
            </p>
            <ul className="space-y-0.5">
              {g.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm font-bold transition ${
                        isActive
                          ? item.danger
                            ? "bg-coral text-white shadow-xs"
                            : "bg-indigo-50/90 text-royal"
                          : item.danger
                            ? "text-coral/90 hover:bg-red-50"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className="shrink-0">{item.icon}</span>
                      <span className="truncate">{t(item.key)}</span>
                    </span>
                    {item.badge && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Support & Account Footer (matches SaaSly sidebar footer) */}
      <div className="border-t border-slate-100 p-4">
        {focusLocked ? (
          <Button full variant="secondary" onClick={() => setUnlockOpen(true)}>{t("focusUnlock")}</Button>
        ) : user ? (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-royal text-xs font-bold text-white">
                {user.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-900">{user.name}</p>
                <p className="truncate text-[11px] text-slate-500">{user.email}</p>
              </div>
            </div>
            <div className="mt-2.5 flex gap-1.5">
              <Link
                to="/"
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center text-[11px] font-bold text-slate-700 hover:bg-slate-50"
              >
                {t("landing")}
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-bold text-coral hover:bg-red-50"
              >
                {t("logout")}
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 to-sky-50/80 p-3.5">
            <p className="text-xs font-bold text-slate-800">
              {lang === "ur" ? "نگہبان اکاؤنٹ آزمائیں" : "Caregiver Workspace"}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {lang === "ur" ? "ایک کلک ڈیمو لاگ اِن دستیاب ہے" : "Sign in or use 1-click demo"}
            </p>
            <div className="mt-2.5 flex gap-1.5">
              <Link
                to="/login"
                className="flex-1 rounded-xl bg-royal px-3 py-1.5 text-center text-xs font-bold text-white shadow-xs shadow-royal/20 transition hover:bg-royal-dark"
              >
                {t("login")}
              </Link>
              <Link
                to="/"
                className="rounded-xl border border-slate-200/90 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {t("landing")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-[#f5f8fc] text-ink">
      <LocationTracker
        profileId={activeProfile?.id ?? null}
        canTrackLocation={
          !activeProfile?.ownerId ||
          activeProfile.isOwner === true ||
          activeProfile.careRole === "nurse_caregiver"
        }
      />
      {/* Desktop persistent left sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-e border-slate-200/80 bg-white lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label={t("menu")}>
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-e border-slate-200 bg-white shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main content column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sleek SaaS Top Header with Search Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200/75 bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={t("menu")}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg font-bold text-slate-700 lg:hidden"
              >
                ☰
              </button>

              {!focusLocked && <form onSubmit={submitTopSearch} className="relative w-full max-w-md">
                <span className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-slate-400">
                  <IconSearch width={16} height={16} />
                </span>
                <input
                  type="search"
                  value={topSearch}
                  onChange={(e) => setTopSearch(e.target.value)}
                  placeholder={t("searchCards")}
                  aria-label={t("searchCards")}
                  className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/80 ps-10 pe-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-royal focus:bg-white focus:outline-none"
                />
              </form>}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <NavLink
                to="/emergency"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-bold text-coral ring-1 ring-coral/25 transition hover:bg-coral hover:text-white active:scale-95 sm:text-sm"
              >
                <IconEmergency width={16} height={16} />
                <span>{t("emergency")}</span>
              </NavLink>
              {!focusLocked && <button
                type="button"
                onClick={() => set({ lang: lang === "en" ? "ur" : "en" })}
                className="min-h-10 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-royal sm:text-sm"
                aria-label={t("language")}
              >
                {lang === "en" ? "اردو" : "English"}
              </button>}
              {focusLocked ? (
                <Button size="sm" onClick={() => setUnlockOpen(true)}>{t("focusUnlock")}</Button>
              ) : !user ? (
                <Link
                  to="/login"
                  className="hidden min-h-10 items-center rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800 sm:inline-flex sm:text-sm"
                >
                  {t("login")}
                </Link>
              ) : (
                <Link
                  to="/caregiver"
                  className="hidden min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:border-royal/40 sm:inline-flex"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-royal text-[11px] text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:pb-10">
          <Outlet />
        </main>

        {/* Mobile bottom quick bar */}
        <nav
          aria-label="Quick mobile navigation"
          className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        >
          <ul className="flex">
            {(focusLocked
              ? [
                  { to: "/board", key: "board" as TKey, icon: <IconTalk /> },
                  { to: "/feelings", key: "feelings" as TKey, icon: <IconFeelings /> },
                  { to: "/routine", key: "routine" as TKey, icon: <IconRoutine /> },
                  { to: "/emergency", key: "emergency" as TKey, icon: <IconEmergency /> },
                ]
              : [
                  { to: "/dashboard", key: "dashboard" as TKey, icon: <IconDashboard /> },
                  { to: "/board", key: "board" as TKey, icon: <IconTalk /> },
                  { to: "/feelings", key: "feelings" as TKey, icon: <IconFeelings /> },
                  { to: "/routine", key: "routine" as TKey, icon: <IconRoutine /> },
                ]
            ).map((n) => (
              <li key={n.to} className="flex-1">
                <NavLink
                  to={n.to}
                  className={({ isActive }) =>
                    `flex min-h-14 flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-bold ${
                      isActive ? "text-royal" : "text-slate-500"
                    }`
                  }
                >
                  {n.icon}
                  <span>{t(n.key)}</span>
                </NavLink>
              </li>
            ))}
            {!focusLocked && <li className="flex-1">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex min-h-14 w-full flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-bold text-slate-500"
              >
                <span aria-hidden className="text-base leading-none">
                  ☰
                </span>
                <span>{t("menu")}</span>
              </button>
            </li>}
          </ul>
        </nav>
      </div>
      {unlockOpen && <FocusLockModal onClose={() => setUnlockOpen(false)} />}
    </div>
  );
}
