import type { AlarmAdapter } from "./types";

const shortPulseSeconds = 0.18;
const longPulseSeconds = 0.54;
const gapSeconds = 0.12;
const pauseSeconds = 1;

let context: AudioContext | null = null;
let oscillator: OscillatorNode | null = null;
let gain: GainNode | null = null;
let cycleTimer: number | null = null;

export const webAlarm: AlarmAdapter = {
  async start() {
    if (context) return;
    if (typeof window.AudioContext !== "function") throw new Error("audio-not-supported");

    const audioContext = new window.AudioContext();
    const tone = audioContext.createOscillator();
    const volume = audioContext.createGain();
    context = audioContext;
    oscillator = tone;
    gain = volume;

    tone.type = "sine";
    tone.frequency.value = 880;
    volume.gain.value = 0;
    tone.connect(volume);
    volume.connect(audioContext.destination);
    tone.start();

    try {
      await audioContext.resume();
    } catch (error) {
      this.stop();
      throw error;
    }

    const scheduleCycle = () => {
      if (context !== audioContext) return;

      const startAt = audioContext.currentTime + 0.05;
      volume.gain.cancelScheduledValues(startAt);
      volume.gain.setValueAtTime(0, startAt);
      let cursor = startAt;
      const pulses = [
        shortPulseSeconds,
        shortPulseSeconds,
        shortPulseSeconds,
        longPulseSeconds,
        longPulseSeconds,
        longPulseSeconds,
        shortPulseSeconds,
        shortPulseSeconds,
        shortPulseSeconds,
      ];

      for (const duration of pulses) {
        volume.gain.setValueAtTime(0, cursor);
        volume.gain.linearRampToValueAtTime(0.7, cursor + 0.02);
        volume.gain.linearRampToValueAtTime(0, cursor + duration);
        cursor += duration + gapSeconds;
      }

      cycleTimer = window.setTimeout(scheduleCycle, (cursor - startAt + pauseSeconds) * 1000);
    };

    scheduleCycle();
  },

  stop() {
    const activeContext = context;
    context = null;
    if (cycleTimer !== null) window.clearTimeout(cycleTimer);
    cycleTimer = null;
    try {
      oscillator?.stop();
    } catch {
      // The oscillator may not have started if audio setup failed.
    }
    oscillator?.disconnect();
    gain?.disconnect();
    oscillator = null;
    gain = null;
    if (activeContext && activeContext.state !== "closed") void activeContext.close();
  },
};
