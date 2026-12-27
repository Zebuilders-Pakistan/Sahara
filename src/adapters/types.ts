// Device adapters: the ONLY place that touches browser / phone features.
// Screens call these interfaces. For the mobile app, add Capacitor versions in
// src/adapters/native/ and switch them in src/adapters/index.ts. See docs/WEB_TO_APP.md.
import type { Lang } from "@/logic/types";

export interface SpeakOptions {
  lang: Lang;
  /** 0.5 (slow) to 1.5 (fast) */
  rate?: number;
  /** Recorded voice file. Used first when present (reliable Urdu, works offline). */
  audioUrl?: string;
}

export interface SpeechAdapter {
  speak(text: string, opts: SpeakOptions): Promise<void>;
  stop(): void;
  /** Does this device have a built-in voice for the language? */
  hasVoice(lang: Lang): Promise<boolean>;
}

export interface AlarmAdapter {
  start(): Promise<void>;
  stop(): void;
}

export interface ListenHandle {
  stop(): void;
}

export interface ListenAdapter {
  isSupported(): boolean;
  start(opts: {
    lang: Lang;
    onResult: (transcript: string) => void;
    onEnd?: () => void;
    onError?: (message: string) => void;
  }): ListenHandle;
}

export interface CameraAdapter {
  isSupported(): boolean;
  open(): Promise<MediaStream>;
  close(stream: MediaStream): void;
}

export interface PhotoAdapter {
  /** Let the user choose or take a photo. Returns a small compressed data URL, or null if cancelled. */
  pick(): Promise<string | null>;
}

export interface StorageAdapter {
  get<T>(key: string, fallback: T): T;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

export interface FileAdapter {
  /** Save text as a file on the device (used for "Export data"). */
  download(filename: string, text: string, mime?: string): void;
}
