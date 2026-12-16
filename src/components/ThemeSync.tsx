import { useEffect } from "react";
import { useSettings } from "@/store/settings";

/** Syncs language, RTL direction, font scale, and high-contrast mode across all routes (landing, auth, dashboard). */
export function ThemeSync() {
  const { lang, fontScale, highContrast } = useSettings();

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = lang === "ur" ? "rtl" : "ltr";
    el.style.fontSize = `${16 * fontScale}px`;
    el.dataset.theme = highContrast ? "hc" : "";
  }, [lang, fontScale, highContrast]);

  return null;
}
