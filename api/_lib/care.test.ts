import { describe, expect, it } from "vitest";
import {
  canManageMembers,
  canPostCareUpdates,
  canShareLocation,
  canViewLocationCoordinates,
  distanceInMeters,
  isCareRole,
  validCoordinates,
  validateCareMember,
  validateCareUpdate,
} from "./care";

describe("care-circle validation", () => {
  it("accepts only supported roles and valid invite emails", () => {
    expect(isCareRole("nurse_caregiver")).toBe(true);
    expect(isCareRole("owner")).toBe(false);
    expect(validateCareMember("family@example.com", "family_viewer")).toBeNull();
    expect(validateCareMember("family@example.com", "family_viewer", "+1 555 123 4567")).toBeNull();
    expect(validateCareMember("not-an-email", "family_viewer")).toBeTruthy();
    expect(validateCareMember("family@example.com", "family_viewer", "bad")).toBeTruthy();
  });

  it("enforces role-based circle, feed and location permissions", () => {
    expect(canManageMembers(false, "nurse_caregiver")).toBe(false);
    expect(canManageMembers(false, "family_admin")).toBe(true);
    expect(canPostCareUpdates(false, "family_viewer")).toBe(false);
    expect(canPostCareUpdates(false, "nurse_caregiver")).toBe(true);
    expect(canShareLocation(true, null)).toBe(true);
    expect(canShareLocation(false, "nurse_caregiver")).toBe(true);
    expect(canShareLocation(false, "family_admin")).toBe(false);
    expect(canShareLocation(false, "family_viewer")).toBe(false);
    expect(canViewLocationCoordinates(true, null)).toBe(true);
    expect(canViewLocationCoordinates(false, "family_admin")).toBe(true);
    expect(canViewLocationCoordinates(false, "family_viewer")).toBe(false);
  });

  it("bounds update text and photo payloads", () => {
    expect(validateCareUpdate("Medication given", null)).toBeNull();
    expect(validateCareUpdate("Medication given", "data:image/jpeg;base64,aGVsbG8=")).toBeNull();
    expect(validateCareUpdate("Medication given", "data:image/svg+xml,<svg/>")).toBeTruthy();
    expect(validateCareUpdate("   ", null)).toBeTruthy();
    expect(validateCareUpdate("x".repeat(501), null)).toBeTruthy();
    expect(validateCareUpdate("Update", "x".repeat(200_001))).toBeTruthy();
  });

  it("validates coordinates and calculates safe-zone distance", () => {
    expect(validCoordinates(90, 180)).toBe(true);
    expect(validCoordinates(91, 0)).toBe(false);
    expect(validCoordinates(0, Number.NaN)).toBe(false);
    expect(distanceInMeters(0, 0, 0, 0)).toBe(0);
    expect(distanceInMeters(0, 0, 0, 1)).toBeGreaterThan(100_000);
  });
});
