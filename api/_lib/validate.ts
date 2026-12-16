// Pure input validation helpers for API routes. Never log passwords or tokens.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const VALID_CATEGORIES = ["core", "food", "people", "places", "activities", "feelings"] as const;
export const VALID_ROLES = ["subject", "verb", "action", "object", "modifier", "standalone"] as const;

export const MAX_IMAGE_CHARS = 200_000;
export const MAX_AUDIO_CHARS = 500_000;

export function normalizeEmail(raw: unknown): string {
  return typeof raw === "string" ? raw.toLowerCase().trim() : "";
}

export function isValidEmail(email: string): boolean {
  return email.length > 3 && email.length <= 254 && EMAIL_RE.test(email);
}

export function validatePassword(raw: unknown): string | null {
  if (typeof raw !== "string") return "Password is required.";
  if (raw.length < 8) return "Password must be at least 8 characters.";
  if (raw.length > 128) return "Password must be at most 128 characters.";
  return null;
}

export function validateName(raw: unknown, maxLen = 80): string | null {
  if (typeof raw !== "string") return "Name is required.";
  const trimmed = raw.trim();
  if (!trimmed) return "Name is required.";
  if (trimmed.length > maxLen) return `Name must be at most ${maxLen} characters.`;
  return null;
}

export function isValidUuid(raw: unknown): raw is string {
  return typeof raw === "string" && UUID_RE.test(raw);
}

export function normalizeLang(raw: unknown): "en" | "ur" {
  return raw === "ur" ? "ur" : "en";
}

export interface CardPayload {
  communicator_id?: string | null;
  category?: string;
  role?: string;
  label_en?: string;
  label_ur?: string;
  spoken_en?: string | null;
  spoken_ur?: string | null;
  image_data?: string | null;
  audio_data?: string | null;
}

export function validateCardPayload(b: CardPayload, requireLabel = true): { error?: string; status?: number } {
  if (b.communicator_id !== undefined && b.communicator_id !== null && !isValidUuid(b.communicator_id)) {
    return { error: "Invalid communicator_id.", status: 400 };
  }
  if (requireLabel && (typeof b.label_en !== "string" || !b.label_en.trim())) {
    return { error: "An English word is required.", status: 400 };
  }
  if (b.label_en !== undefined && (typeof b.label_en !== "string" || b.label_en.trim().length > 120)) {
    return { error: "English word must be at most 120 characters.", status: 400 };
  }
  if (b.label_ur !== undefined && (typeof b.label_ur !== "string" || b.label_ur.trim().length > 120)) {
    return { error: "Urdu word must be at most 120 characters.", status: 400 };
  }
  if (b.category !== undefined && !VALID_CATEGORIES.includes(b.category as (typeof VALID_CATEGORIES)[number])) {
    return { error: "Invalid category.", status: 400 };
  }
  if (b.role !== undefined && !VALID_ROLES.includes(b.role as (typeof VALID_ROLES)[number])) {
    return { error: "Invalid role.", status: 400 };
  }
  if (b.image_data && (typeof b.image_data !== "string" || b.image_data.length > MAX_IMAGE_CHARS)) {
    return { error: "Photo is too large.", status: 413 };
  }
  if (b.audio_data && (typeof b.audio_data !== "string" || b.audio_data.length > MAX_AUDIO_CHARS)) {
    return { error: "Audio recording is too large.", status: 413 };
  }
  return {};
}
