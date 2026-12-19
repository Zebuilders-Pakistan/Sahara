import { useEffect, useState } from "react";
import { alarm, storage } from "@/adapters";
import { PageHeader, Panel, Section } from "@/components/ui";
import { emergencyPhrases } from "@/data/starterCards";
import { useT } from "@/i18n";
import { speakText } from "@/lib/speak";
import { useSettings } from "@/store/settings";

interface EmergencyMedicalCard {
  name: string;
  phone: string;
  notes: string;
}

const emptyMedicalCard: EmergencyMedicalCard = { name: "", phone: "", notes: "" };

// Must stay one tap, big, and work offline. Never add steps here.
export function Emergency() {
  const t = useT();
  const { lang, rate } = useSettings();
  const [activePhrase, setActivePhrase] = useState("");
  const [alarmActive, setAlarmActive] = useState(false);
  const [alarmError, setAlarmError] = useState(false);
  const [medicalCard, setMedicalCard] = useState(() =>
    storage.get<EmergencyMedicalCard>("emergency-medical-card", emptyMedicalCard),
  );
  const isUr = lang === "ur";

  useEffect(() => () => alarm.stop(), []);

  const updateMedicalCard = (patch: Partial<EmergencyMedicalCard>) => {
    setMedicalCard((current) => {
      const updated = { ...current, ...patch };
      storage.set("emergency-medical-card", updated);
      return updated;
    });
  };

  const startAlarm = async () => {
    setAlarmError(false);
    try {
      await alarm.start();
      setAlarmActive(true);
    } catch {
      setAlarmError(true);
    }
  };

  const stopAlarm = () => {
    alarm.stop();
    setAlarmActive(false);
  };

  return (
    <div dir={isUr ? "rtl" : "ltr"} className="space-y-4 py-2">
      <PageHeader
        icon="🆘"
        title={t("emergency")}
        tone="danger"
        subtitle={
          isUr
            ? "فوری مدد کے لیے کوئی بھی بڑا سرخ بٹن ایک بار دبائیں۔"
            : "Tap any large red button once to speak aloud and show the message clearly."
        }
      />

      {activePhrase && (
        <div
          role="alert"
          className="rounded-3xl border-4 border-ink bg-coral p-6 text-3xl font-extrabold leading-snug text-white shadow-lg sm:p-8 sm:text-5xl"
        >
          <span aria-hidden className="me-3">🔊</span>
          {activePhrase}
        </div>
      )}

      <Panel className="space-y-3 border-2 border-coral bg-red-50">
        <h2 className="text-xl font-extrabold text-ink">
          {isUr ? "آف لائن ہنگامی الارم" : "Offline Emergency Alarm"}
        </h2>
        <p className="text-base font-semibold text-ink">
          {isUr
            ? "یہ الارم انٹرنیٹ یا آواز کی سہولت کے بغیر بھی چلتا ہے۔"
            : "Plays an SOS tone directly on this device, without internet or speech voices."}
        </p>
        <div className="flex flex-wrap gap-3">
          {!alarmActive ? (
            <button
              type="button"
              onClick={startAlarm}
              className="min-h-14 rounded-2xl bg-coral px-6 py-3 text-lg font-extrabold text-white shadow-md hover:brightness-95"
            >
              🆘 {isUr ? "ہنگامی الارم بجائیں" : "Sound Emergency Alarm"}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopAlarm}
              className="min-h-14 rounded-2xl bg-ink px-6 py-3 text-lg font-extrabold text-white shadow-md hover:brightness-125"
            >
              ⏹ {isUr ? "الارم بند کریں" : "Stop Alarm"}
            </button>
          )}
          {alarmActive && (
            <span
              role="status"
              className="inline-flex min-h-14 items-center gap-2 rounded-2xl border-2 border-coral bg-white px-5 text-lg font-extrabold text-coral motion-safe:animate-pulse motion-reduce:animate-none"
            >
              <span aria-hidden className="text-2xl">🔴</span>
              {isUr ? "مدد کے لیے SOS" : "SOS — help needed"}
            </span>
          )}
        </div>
        {alarmError && (
          <p role="alert" className="font-bold text-coral">
            {isUr
              ? "اس آلے پر الارم کی آواز دستیاب نہیں۔"
              : "Alarm audio is unavailable on this device."}
          </p>
        )}
      </Panel>

      <div className="grid gap-3.5 sm:grid-cols-2">
        {emergencyPhrases.map((p) => {
          const text = isUr ? p.ur : p.en;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActivePhrase(text);
                speakText(text, lang, rate);
              }}
              className="flex min-h-24 items-center gap-4 rounded-3xl bg-coral p-6 text-start text-xl font-bold text-white shadow-md shadow-coral/20 transition hover:brightness-95 active:scale-[0.98] sm:text-2xl"
            >
              <span aria-hidden className="text-5xl">
                {p.emoji}
              </span>
              <span>{text}</span>
            </button>
          );
        })}
      </div>

      <Section title={isUr ? "ہنگامی طبی اور رابطہ کارڈ" : "Emergency Medical & Contact Card"}>
        <Panel className="space-y-4">
          <p className="text-sm font-semibold text-ink/75">
            {isUr
              ? "یہ معلومات صرف اس آلے پر محفوظ ہوتی ہیں۔"
              : "Saved on this device only."}
          </p>
          <label className="block space-y-1.5">
            <span className="font-bold">{isUr ? "بات کرنے والے کا نام" : "Communicator name"}</span>
            <input
              value={medicalCard.name}
              onChange={(event) => updateMedicalCard({ name: event.target.value })}
              maxLength={80}
              autoComplete="name"
              className="min-h-12 w-full rounded-xl border-2 border-line bg-white px-4 py-2 text-base text-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="font-bold">{isUr ? "نگہبان کا فون" : "Caregiver phone"}</span>
            <input
              type="tel"
              value={medicalCard.phone}
              onChange={(event) => updateMedicalCard({ phone: event.target.value })}
              maxLength={32}
              autoComplete="tel"
              className="min-h-12 w-full rounded-xl border-2 border-line bg-white px-4 py-2 text-base text-ink"
            />
          </label>
          {medicalCard.phone.replace(/[^\d+]/g, "") && (
            <a
              href={`tel:${medicalCard.phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex min-h-12 items-center rounded-xl bg-teal px-5 py-3 font-extrabold text-white"
            >
              📞 {isUr ? "نگہبان کو کال کریں" : "Call caregiver"}
            </a>
          )}
          <label className="block space-y-1.5">
            <span className="font-bold">{isUr ? "الرجی / اہم نوٹس" : "Allergies / important notes"}</span>
            <textarea
              value={medicalCard.notes}
              onChange={(event) => updateMedicalCard({ notes: event.target.value })}
              maxLength={500}
              rows={3}
              className="w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-base text-ink"
            />
          </label>
        </Panel>
      </Section>
    </div>
  );
}
