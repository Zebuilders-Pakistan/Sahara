import type { ListenAdapter } from "./types";

// Browser speech recognition. Chrome-based browsers only; may need internet.
// Always keep tapping as an alternative. (Types written by hand: not in TypeScript's DOM lib.)
interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type Ctor = new () => Recognition;

const getCtor = (): Ctor | undefined => {
  const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const webListen: ListenAdapter = {
  isSupported: () => !!getCtor(),

  start({ lang, onResult, onEnd, onError }) {
    const Rec = getCtor();
    if (!Rec) {
      onError?.("not-supported");
      return { stop() {} };
    }
    const r = new Rec();
    r.lang = lang === "ur" ? "ur-PK" : "en-US";
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => onResult(e.results[0][0].transcript);
   r.onerror = (e) => {
  console.log("Recognition error:", e.error);
  onError?.(e.error);
};
    r.onend = () => onEnd?.();
    r.start();
    return { stop: () => r.stop() };
  },
};
