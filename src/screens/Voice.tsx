import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listen, type ListenHandle } from "@/adapters";
import { Notice, PageHeader, Panel } from "@/components/ui";
import { starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import { parseCommand } from "@/logic/commands";
import { compose } from "@/logic/sentence";
import { speakCards, speakText } from "@/lib/speak";
import { useSentence } from "@/store/sentence";
import { useSettings } from "@/store/settings";

const sampleCommands = [
  { en: "I need water", ur: "پانی", icon: "💧" },
  { en: "I want food", ur: "کھانا", icon: "🍛" },
  { en: "Help", ur: "مدد", icon: "🆘" },
  { en: "Thank you", ur: "شکریہ", icon: "💛" },
  { en: "speak", ur: "بولیں", icon: "🔊" },
  { en: "repeat", ur: "دوبارہ", icon: "↻" },
  { en: "undo", ur: "واپس", icon: "⌫" },
  { en: "clear", ur: "صاف", icon: "✕" },
  { en: "emergency", ur: "ہنگامی", icon: "🚨" },
];

export function Voice() {
  const t = useT();
  const nav = useNavigate();
  const { lang, rate } = useSettings();
  const { cards, addMany, clear, removeLast } = useSentence();
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [msg, setMsg] = useState("");
  const handle = useRef<ListenHandle | null>(null);
  const isUr = lang === "ur";

  const run = (text: string) => {
    setHeard(text);
    const cmd = parseCommand(text, starterCards);
    if (!cmd) {
      setMsg(t("notUnderstood"));
      speakText(t("notUnderstood"), lang, rate);
      return;
    }
    setMsg("");
    switch (cmd.type) {
      case "emergency":
        nav("/emergency");
        break;
      case "phrase":
        addMany(cmd.cards);
        speakCards(cmd.cards);
        break;
      case "speak":
      case "repeat":
        speakCards(cards);
        break;
      case "clear":
        clear();
        break;
      case "back":
        removeLast();
        break;
    }
  };

  const toggle = () => {
    if (listening) {
      handle.current?.stop();
      return;
    }
    setListening(true);
    handle.current = listen.start({
      lang,
      onResult: run,
      onEnd: () => setListening(false),
      onError: () => {
        setListening(false);
        setMsg(t("voiceUnsupported"));
      },
    });
  };

  const currentSentence = compose(cards, lang);

  return (
    <div className="space-y-6 py-2">
      <PageHeader
        icon="🎙️"
        title={t("voice")}
        subtitle={
          isUr
            ? "مائیک بٹن دبا کر حکم بولیں، یا نیچے دیے گئے صوتی احکامات کو کلک کر کے آزمائیں۔"
            : "Tap the microphone to speak hands-free commands, or tap any command chip on the right to run it instantly."
        }
      />

      {!listen.isSupported() && <Notice tone="warning">{t("voiceUnsupported")}</Notice>}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        {/* Left Microphone Studio Card */}
        <Panel className="flex flex-col items-center justify-center py-8 text-center">
          <div className="relative flex items-center justify-center">
            {listening && <span className="absolute h-44 w-44 animate-ping rounded-full bg-coral/25" aria-hidden />}
            <button
              type="button"
              onClick={toggle}
              aria-pressed={listening}
              aria-label={listening ? t("listening") : t("tapToListen")}
              className={`relative flex h-40 w-40 items-center justify-center rounded-full text-6xl text-white shadow-xl transition active:scale-95 ${
                listening ? "bg-coral shadow-coral/30" : "bg-teal shadow-teal/25 hover:bg-teal-dark"
              }`}
            >
              🎙️
            </button>
          </div>

          <p className="mt-5 text-xl font-bold" aria-live="polite">
            {listening ? t("listening") : t("tapToListen")}
          </p>
          <p className="mt-1 text-xs font-bold text-ink/55">
            🔒 {isUr ? "آواز ڈیوائس پر ہی رہتی ہے، سرور پر اپ لوڈ نہیں ہوتی" : "Processed in browser · Audio is never uploaded to our server"}
          </p>

          {heard && (
            <div className="mt-4 w-full max-w-sm rounded-2xl border border-line bg-mist p-3 text-base">
              {t("heard")}: <strong>“{heard}”</strong>
            </div>
          )}
          {msg && (
            <div className="mt-3 w-full max-w-sm">
              <Notice tone="error">{msg}</Notice>
            </div>
          )}
        </Panel>

        {/* Right Command Chips & Current Sentence */}
        <div className="space-y-4">
          <Panel>
            <h2 className="text-lg font-bold">{isUr ? "موجودہ جملہ" : "Current Composed Sentence"}</h2>
            <p className="mt-2 min-h-12 rounded-xl border border-line bg-mist/60 px-3.5 py-2.5 text-lg font-bold">
              {currentSentence || <span className="text-ink/50">{t("emptySentence")}</span>}
            </p>
          </Panel>

          <Panel>
            <h2 className="text-lg font-bold">
              {isUr ? "فوری صوتی احکامات (بولیں یا دبائیں)" : "Supported Commands — Say or Tap to Test"}
            </h2>
            <p className="mt-1 text-xs text-ink/65">
              {isUr
                ? "کسی بھی چِپ پر کلک کر کے صوتی کمانڈ کا نتیجہ فوراً دیکھیں۔"
                : "Tap any command chip below to simulate & execute that voice command right away."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {sampleCommands.map((c) => {
                const phrase = isUr ? c.ur : c.en;
                return (
                  <button
                    key={c.en}
                    type="button"
                    onClick={() => run(phrase)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-line bg-mist/60 px-3.5 py-2 text-sm font-bold text-ink transition hover:border-teal hover:bg-white active:scale-95"
                  >
                    <span aria-hidden>{c.icon}</span>
                    <span>“{phrase}”</span>
                  </button>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
