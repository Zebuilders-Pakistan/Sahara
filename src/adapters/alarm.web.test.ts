import { afterEach, describe, expect, it, vi } from "vitest";
import { webAlarm } from "./alarm.web";

class FakeAudioParam {
  setValueAtTime = vi.fn();
  linearRampToValueAtTime = vi.fn();
  cancelScheduledValues = vi.fn();
}

class FakeOscillator {
  type = "";
  frequency = { value: 0 };
  connect = vi.fn();
  start = vi.fn();
  stop = vi.fn();
  disconnect = vi.fn();
}

class FakeGain {
  gain = new FakeAudioParam();
  connect = vi.fn();
  disconnect = vi.fn();
}

class FakeAudioContext {
  static latest: FakeAudioContext;
  currentTime = 0;
  state: AudioContextState = "running";
  destination = {};
  oscillator = new FakeOscillator();
  volume = new FakeGain();
  resume = vi.fn().mockResolvedValue(undefined);
  close = vi.fn().mockImplementation(() => {
    this.state = "closed";
    return Promise.resolve();
  });

  constructor() {
    FakeAudioContext.latest = this;
  }

  createOscillator() {
    return this.oscillator;
  }

  createGain() {
    return this.volume;
  }
}

describe("webAlarm", () => {
  afterEach(() => {
    webAlarm.stop();
    vi.unstubAllGlobals();
  });

  it("plays a repeating SOS pattern using Web Audio and stops cleanly", async () => {
    vi.stubGlobal("window", {
      AudioContext: FakeAudioContext,
      setTimeout: vi.fn(() => 1),
      clearTimeout: vi.fn(),
    });

    await webAlarm.start();
    const audio = FakeAudioContext.latest;

    expect(audio.resume).toHaveBeenCalledOnce();
    expect(audio.oscillator.start).toHaveBeenCalledOnce();
    expect(audio.oscillator.frequency.value).toBe(880);
    expect(audio.volume.gain.linearRampToValueAtTime).toHaveBeenCalledTimes(18);

    webAlarm.stop();

    expect(audio.oscillator.stop).toHaveBeenCalledOnce();
    expect(audio.close).toHaveBeenCalledOnce();
  });

  it("reports when Web Audio is unavailable", async () => {
    vi.stubGlobal("window", {});

    await expect(webAlarm.start()).rejects.toThrow("audio-not-supported");
  });
});
