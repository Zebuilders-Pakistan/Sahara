
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listen, type ListenHandle } from "@/adapters";
import { starterCards } from "@/data/starterCards";
import { useT } from "@/i18n";
import { parseCommand } from "@/logic/commands";
import { speakCards, speakText } from "@/lib/speak";
import { useSentence } from "@/store/sentence";
import { useSettings } from "@/store/settings";

export function Voice() {
  const t = useT();
  const nav = useNavigate();
  const { lang, rate, speakConfirmation } = useSettings();
  const { cards, addMany, clear, removeLast } = useSentence();

  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [msg, setMsg] = useState("");
  const [pendingCards, setPendingCards] = useState<typeof cards | null>(null);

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

  if (speakConfirmation) {
    setPendingCards(cmd.cards);
  } else {
    speakCards(cmd.cards);
  }
  break;

      case "speak":
case "repeat":
  if (cards.length > 0) {
    if (speakConfirmation) {
      setPendingCards(cards);
    } else {
      speakCards(cards);
    }
  } else {
    setMsg(t("notUnderstood"));
  }
  break;

      case "clear":
        setPendingCards(null);
        clear();
        break;

      case "back":
        removeLast();
        break;
    }
  };

  const confirmSpeak = () => {
    if (pendingCards) {
      speakCards(pendingCards);
      setPendingCards(null);
    }
  };

  const cancelSpeak = () => {
    setPendingCards(null);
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
      onError: (code) => {
  console.log("Voice error:", code);
  setListening(false);
  setMsg(`Error: ${code}`);
},
    });
  };

  return (
    <div className="mx-auto max-w-xl py-6 text-center">
      <h1 className="text-3xl font-bold">{t("voice")}</h1>

      {!listen.isSupported() && (
        <p className="mt-4 rounded-xl bg-c-people p-3 font-bold">
          {t("voiceUnsupported")}
        </p>
      )}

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

      {pendingCards && (
        <div
          className="mt-6 rounded-xl border-2 border-teal p-5"
          aria-live="polite"
        >
          <h2 className="text-2xl font-bold">
            {t("speakIt")}
          </h2>

          <p className="my-4 text-lg">
            {pendingCards.map((card) => card[lang]).join(" ")}
          </p>

          <div className="flex justify-center gap-4">
            <button
              type="button"
              onClick={confirmSpeak}
              className="rounded-xl bg-teal px-6 py-3 font-bold text-white"
            >
              {t("yes")}
            </button>

            <button
              type="button"
              onClick={cancelSpeak}
              className="rounded-xl border-2 border-coral px-6 py-3 font-bold"
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      )}

      <p className="mt-8 text-base opacity-70">
        “I need water” · “emergency” · “repeat” · “clear” · “undo”
      </p>
    </div>
  );
}
