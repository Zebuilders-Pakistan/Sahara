import type { Lang } from "@/logic/types";
import type { SpeechAdapter } from "./types";

const bcp47 = (lang: Lang) => (lang === "ur" ? "ur-PK" : "en-US");

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) return resolve([]);
    const now = speechSynthesis.getVoices();
    if (now.length) return resolve(now);
    const done = () => resolve(speechSynthesis.getVoices());
    speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1000); // some browsers never fire the event
  });
}

let currentAudio: HTMLAudioElement | null = null;

function playAudio(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const a = new Audio(url);
    currentAudio = a;
    a.onended = () => resolve();
    a.onerror = () => reject(new Error("audio-failed"));
    a.play().catch(reject);
  });
}

export const webSpeech: SpeechAdapter = {
  async speak(text, { lang, rate = 1, audioUrl }) {
    if (audioUrl) {
      try {
        await playAudio(audioUrl);
        return;
      } catch {
        /* fall through to device voice */
      }
    }
    if (!("speechSynthesis" in window)) throw new Error("no-speech-support");
    speechSynthesis.cancel();
    const voices = await loadVoices();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = bcp47(lang);
    u.rate = rate;
    const voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (voice) u.voice = voice;
    await new Promise<void>((resolve) => {
      u.onend = () => resolve();
      u.onerror = () => resolve();
      speechSynthesis.speak(u);
    });
  },
  stop() {
    currentAudio?.pause();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  },
  async hasVoice(lang) {
    const voices = await loadVoices();
    return voices.some((v) => v.lang.toLowerCase().startsWith(lang));
  },
};
