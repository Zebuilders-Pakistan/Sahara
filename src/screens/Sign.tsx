import { useEffect, useRef, useState } from "react";
import { camera } from "@/adapters";
import { Badge, Button, Notice, PageHeader, Panel } from "@/components/ui";
import { useT } from "@/i18n";
import { speakText } from "@/lib/speak";
import { useSettings } from "@/store/settings";

const pslStarterSigns = [
  { id: "salam", emoji: "👋", en: "Assalam-o-Alaikum", ur: "السلام علیکم", cueEn: "Right hand raised gently to forehead", cueUr: "دایاں ہاتھ پیشانی کی طرف اٹھائیں" },
  { id: "water", emoji: "💧", en: "I need water", ur: "مجھے پانی چاہیے", cueEn: "Index finger taps near chin / mouth", cueUr: "شہادت کی انگلی ہونٹوں کے قریب لائیں" },
  { id: "food", emoji: "🍛", en: "I want food", ur: "مجھے کھانا چاہیے", cueEn: "Fingertips brought together to mouth", cueUr: "انگلیاں ملا کر منہ کی طرف لائیں" },
  { id: "help", emoji: "🆘", en: "Please help me", ur: "براہِ کرم میری مدد کریں", cueEn: "Thumbs-up hand lifted on open palm", cueUr: "کھلی ہتھیلی پر دوسرا ہاتھ اوپر اٹھائیں" },
  { id: "thanks", emoji: "💛", en: "Thank you", ur: "شکریہ", cueEn: "Flat hand moves forward from chin", cueUr: "ہاتھ ٹھوڑی سے آگے کی طرف بڑھائیں" },
  { id: "yes", emoji: "✅", en: "Yes", ur: "ہاں", cueEn: "Fist nods up and down", cueUr: "بند مٹھی کو اوپر نیچے ہلائیں" },
  { id: "no", emoji: "❌", en: "No", ur: "نہیں", cueEn: "Index & middle finger tap thumb", cueUr: "انگلیوں سے نفی کا اشارہ کریں" },
  { id: "pain", emoji: "🤕", en: "I am in pain", ur: "مجھے درد ہو رہا ہے", cueEn: "Both index fingers point toward each other", cueUr: "دونوں شہادت کی انگلیاں آمنے سامنے کریں" },
];

export function Sign() {
  const t = useT();
  const { lang, rate } = useSettings();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [on, setOn] = useState(false);
  const [error, setError] = useState("");
  const isUr = lang === "ur";

  const stop = () => {
    if (stream.current) camera.close(stream.current);
    stream.current = null;
    setOn(false);
  };
  useEffect(() => stop, []);

  const start = async () => {
    if (!camera.isSupported()) return setError(t("cameraUnsupported"));
    try {
      stream.current = await camera.open();
      if (video.current) video.current.srcObject = stream.current;
      setOn(true);
      setError("");
    } catch {
      setError(t("cameraUnsupported"));
    }
  };

  return (
    <div className="space-y-6 py-2">
      <PageHeader
        icon="🤟"
        title={t("sign")}
        subtitle={t("signNote")}
        actions={<Badge tone="amber">PSL · Roadmap v1.5</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1.15fr]">
        {/* Left Camera Preview Card */}
        <Panel className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">{isUr ? "کیمرہ پری ویو (ڈیوائس پر)" : "On-Device Camera Preview"}</h2>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${on ? "bg-c-action text-ink" : "bg-mist text-ink/60"}`}>
              {on ? (isUr ? "کیمرہ آن" : "Camera Live") : isUr ? "کیمرہ بند" : "Standby"}
            </span>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-line bg-ink/10">
            <video ref={video} autoPlay playsInline muted className="aspect-4/3 w-full object-cover" />
            {!on && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
                <span className="text-5xl" aria-hidden>
                  📷
                </span>
                <p className="max-w-xs text-sm font-bold text-ink/70">
                  {isUr
                    ? "کیمرہ کھولیں تاکہ اشاروں کی پریکٹس کر سکیں۔ کوئی ویڈیو سرور پر نہیں جاتی۔"
                    : "Open the camera to preview hand framing. Video never leaves your device."}
                </p>
              </div>
            )}
          </div>

          {error && <Notice tone="error">{error}</Notice>}

          <Button full size="lg" variant={on ? "danger" : "primary"} icon={on ? "⏹️" : "📷"} onClick={on ? stop : start}>
            {on ? t("closeCamera") : t("openCamera")}
          </Button>

          <p className="text-xs font-bold text-ink/60">
            🔒 {isUr ? "اصول 5: کیمرہ ویڈیو کبھی سرور پر اپ لوڈ نہیں ہوتی۔" : "Privacy Rule #5: Camera video is processed locally and never uploaded."}
          </p>
        </Panel>

        {/* Right PSL Starter Reference Deck */}
        <Panel className="space-y-4">
          <div>
            <h2 className="text-lg font-bold">
              {isUr ? "بنیادی پاکستانی اشارے (دبا کر آواز سنیں)" : "Starter PSL Signs — Tap Any Card to Speak"}
            </h2>
            <p className="mt-1 text-xs text-ink/65">
              {isUr
                ? "ورژن 1.5 کے لیے منتخب بنیادی اشارے؛ کسی بھی کارڈ پر کلک کر کے جملہ سنیں۔"
                : "Target vocabulary for the v1.5 MediaPipe + TensorFlow.js landmark model. Tap a sign to speak it aloud now."}
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {pslStarterSigns.map((s) => {
              const phrase = isUr ? s.ur : s.en;
              const cue = isUr ? s.cueUr : s.cueEn;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => speakText(phrase, lang, rate)}
                  className="flex min-h-16 items-start gap-3 rounded-2xl border border-line bg-mist/55 p-3 text-start transition hover:border-teal hover:bg-white active:scale-[0.99]"
                >
                  <span aria-hidden className="text-3xl leading-none">
                    {s.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-ink">{phrase}</span>
                    <span className="mt-0.5 block text-xs text-ink/65">{cue}</span>
                  </span>
                  <span aria-hidden className="text-xs text-teal">
                    🔊
                  </span>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
}
