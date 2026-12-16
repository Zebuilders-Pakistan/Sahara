import { describe, expect, it, beforeEach } from "vitest";
import { checkRateLimit, resetRateLimits } from "./rateLimit";
import { isValidEmail, isValidUuid, normalizeEmail, validateCardPayload, validateName, validatePassword } from "./validate";

describe("validate helpers", () => {
  it("validates and normalizes emails", () => {
    expect(normalizeEmail("  User@Example.COM ")).toBe("user@example.com");
    expect(isValidEmail("user@example.com")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
  });

  it("validates passwords and names", () => {
    expect(validatePassword("short")).toBeTruthy();
    expect(validatePassword("12345678")).toBeNull();
    expect(validateName("   ")).toBeTruthy();
    expect(validateName("Amina")).toBeNull();
  });

  it("validates UUIDs", () => {
    expect(isValidUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(isValidUuid("not-a-uuid")).toBe(false);
  });

  it("validates card payloads and size limits", () => {
    expect(validateCardPayload({ label_en: "Water", category: "food", role: "object" })).toEqual({});
    expect(validateCardPayload({ label_en: "" }).status).toBe(400);
    expect(validateCardPayload({ label_en: "Water", category: "bad" }).status).toBe(400);
    expect(validateCardPayload({ label_en: "Water", image_data: "x".repeat(200_001) }).status).toBe(413);
    expect(validateCardPayload({ label_en: "Water", audio_data: "x".repeat(500_001) }).status).toBe(413);
  });
});

describe("rateLimit", () => {
  beforeEach(() => resetRateLimits());

  it("allows up to maxRequests then blocks until window expires", () => {
    const t0 = 1_000_000;
    expect(checkRateLimit("login:1.2.3.4", 2, 60_000, t0).allowed).toBe(true);
    expect(checkRateLimit("login:1.2.3.4", 2, 60_000, t0 + 100).allowed).toBe(true);
    const blocked = checkRateLimit("login:1.2.3.4", 2, 60_000, t0 + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBe(60);

    // Different key is unaffected
    expect(checkRateLimit("login:5.6.7.8", 2, 60_000, t0 + 200).allowed).toBe(true);

    // After window passes, allowed again
    expect(checkRateLimit("login:1.2.3.4", 2, 60_000, t0 + 60_001).allowed).toBe(true);
  });
});
