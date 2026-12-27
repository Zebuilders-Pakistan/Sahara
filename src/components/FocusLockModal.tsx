import { useState } from "react";
import { Button } from "@/components/ui";
import { useT } from "@/i18n";
import { useFocusLock } from "@/store/focusLock";

export function FocusLockModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const unlock = useFocusLock((state) => state.unlock);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await unlock(value)) {
      onClose();
      return;
    }
    setValue("");
    setError(t("focusPinIncorrect"));
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4" role="presentation">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="focus-unlock-title"
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
      >
        <h2 id="focus-unlock-title" className="text-2xl font-bold">{t("focusUnlock")}</h2>
        <label className="block font-bold" htmlFor="focus-pin">{t("caregiverPin")}</label>
        <input
          id="focus-pin"
          type="password"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{4}"
          maxLength={4}
          required
          autoFocus
          value={value}
          onChange={(event) => setValue(event.target.value.replace(/\D/g, "").slice(0, 4))}
          className="min-h-14 w-full rounded-xl border-2 border-line p-3 text-center text-3xl tracking-[0.5em]"
        />
        {error && <p role="alert" className="font-bold text-coral">{error}</p>}
        <div className="flex gap-3">
          <Button type="submit" className="flex-1">{t("focusUnlock")}</Button>
          <Button type="button" variant="secondary" onClick={onClose}>{t("cancel")}</Button>
        </div>
      </form>
    </div>
  );
}
