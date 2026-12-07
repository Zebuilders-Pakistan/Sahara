import { en } from "./en";
import { ur } from "./ur";
import type { Lang } from "@/logic/types";
import { useSettings } from "@/store/settings";

export const dictionaries = { en, ur };
export type TKey = keyof typeof en;

/** Usage: const t = useT(); t("speak") */
export function useT() {
  const lang = useSettings((s) => s.lang);
  return (key: TKey) => dictionaries[lang as Lang][key];
}
