import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listen, type ListenHandle } from "@/adapters";
import { starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import { parseCommand } from "@/logic/commands";
import { speakCards, speakText } from "@/lib/speak";
import { useSentence } from "@/store/sentence";
import { useSettings } from "@/store/settings";

// OWNER: @yusra-ali10 (voice & accessibility). Working starter: tap, speak a command, app acts.
// To build: spoken guidance on every screen, "voice mode" that auto-listens, Urdu commands,
// confirm-before-speak ("Speak it?"), and testing with screen readers + blind users.
export function Voice() {
  const t = useT();
  const nav = useNavigate();
  const { lang, rate } = useSettings();
  const { cards, addMany, clear, removeLast } = useSentence();
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [msg, setMsg] = useState("");
  const handle = useRef<ListenHandle | null>(null);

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

  return (
    <div className="mx-auto max-w-xl py-6 text-center">
      <h1 className="text-3xl font-bold">{t("voice")}</h1>
      {!listen.isSupported() && <p className="mt-4 rounded-xl bg-c-people p-3 font-bold">{t("voiceUnsupported")}</p>}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={listening}
        className={`mx-auto mt-8 flex h-48 w-48 items-center justify-center rounded-full text-7xl ${
          listening ? "bg-coral text-white" : "bg-teal text-white"
        }`}
        aria-label={listening ? t("listening") : t("tapToListen")}
      >
        🎙️
      </button>
      <p className="mt-4 text-xl font-bold" aria-live="polite">
        {listening ? t("listening") : t("tapToListen")}
      </p>
      {heard && (
        <p className="mt-4 text-lg">
          {t("heard")}: <strong>{heard}</strong>
        </p>
      )}
      {msg && <p className="mt-2 text-lg text-coral">{msg}</p>}
      <p className="mt-8 text-base opacity-70">“I need water” · “emergency” · “repeat” · “clear” · “undo”</p>
    </div>
  );
}
