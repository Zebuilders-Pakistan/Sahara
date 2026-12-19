import { isValidEmail } from "./validate";

export const CARE_ROLES = ["family_admin", "nurse_caregiver", "family_viewer"] as const;
export type CareRole = (typeof CARE_ROLES)[number];
export const MAX_CARE_PHOTO_CHARS = 200_000;

export function isCareRole(role: unknown): role is CareRole {
  return typeof role === "string" && CARE_ROLES.includes(role as CareRole);
}

export function canManageMembers(isOwner: boolean, role: string | null): boolean {
  return isOwner || role === "family_admin";
}

export function canPostCareUpdates(isOwner: boolean, role: string | null): boolean {
  return isOwner || role === "family_admin" || role === "nurse_caregiver";
}

export function canShareLocation(isOwner: boolean, role: string | null): boolean {
  return isOwner || role === "nurse_caregiver";
}

export function canViewLocationCoordinates(isOwner: boolean, role: string | null): boolean {
  return isOwner || role === "family_admin" || role === "nurse_caregiver";
}

export function validateCareMember(email: unknown, role: unknown, phone?: unknown): string | null {
  if (typeof email !== "string" || !isValidEmail(email.trim())) return "A valid family member email is required.";
  if (!isCareRole(role)) return "A valid care-circle role is required.";
  if (phone !== undefined && phone !== "" && (typeof phone !== "string" || !/^\+?[\d\s()-]{7,20}$/.test(phone.trim()))) {
    return "A valid phone number or an empty value is required.";
  }
  return null;
}

export function validateCareUpdate(message: unknown, photo: unknown): string | null {
  if (typeof message !== "string" || !message.trim() || message.trim().length > 500) {
    return "An update between 1 and 500 characters is required.";
  }
  if (photo !== undefined && photo !== null) {
    if (typeof photo !== "string" || photo.length > MAX_CARE_PHOTO_CHARS) return "Photo is too large.";
    if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo)) return "Photo must be a compressed JPEG.";
  }
  return null;
}

export function validCoordinates(latitude: unknown, longitude: unknown): latitude is number {
  return (
    typeof latitude === "number" &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    typeof longitude === "number" &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  );
}

export function distanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = radians(lat2 - lat1);
  const dLon = radians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
