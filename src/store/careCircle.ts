import { create } from "zustand";
import { storage } from "@/adapters";
import { newId } from "@/logic/list";

export type CareRole = "family_admin" | "nurse_caregiver" | "family_viewer";

export interface CareMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: CareRole;
}

export interface CareUpdate {
  id: string;
  message: string;
  photo: string | null;
  author: string;
  createdAt: number;
}

export interface HomeZone {
  latitude: number;
  longitude: number;
  radiusMeters: number;
}

export interface LocationHeartbeat {
  latitude?: number;
  longitude?: number;
  insideSafeZone: boolean | null;
  updatedAt: number;
}

interface CircleData {
  members: CareMember[];
  updates: CareUpdate[];
  homeZone: HomeZone | null;
  heartbeat: LocationHeartbeat | null;
  locationConsented: boolean;
  locationError: string | null;
  consentVersion: number;
}

type CircleState = Record<string, CircleData>;
const KEY = "careCircles";
const emptyCircle = (): CircleData => ({
  members: [],
  updates: [],
  homeZone: null,
  heartbeat: null,
  locationConsented: false,
  locationError: null,
  consentVersion: 0,
});

interface CareCircleStore {
  circles: CircleState;
  addMember: (profileId: string, member: Omit<CareMember, "id">) => void;
  removeMember: (profileId: string, id: string) => void;
  addUpdate: (profileId: string, update: Omit<CareUpdate, "id" | "createdAt">) => void;
  setHomeZone: (profileId: string, zone: HomeZone) => void;
  setHeartbeat: (profileId: string, point: { latitude: number; longitude: number; timestamp: number }) => void;
  setLocationConsented: (profileId: string, consented: boolean) => void;
  setLocationError: (profileId: string, error: string | null) => void;
  setConsentVersion: (profileId: string, version: number) => void;
  removeCircle: (profileId: string) => void;
  clearRemote: () => void;
  clearAll: () => void;
}

export const useCareCircle = create<CareCircleStore>((set, get) => {
  const saveCircle = (profileId: string, update: Partial<CircleData>) => {
    const circle = { ...emptyCircle(), ...get().circles[profileId], ...update };
    const circles = { ...get().circles, [profileId]: circle };
    storage.set(KEY, circles);
    set({ circles });
  };
  return {
    circles: storage.get<CircleState>(KEY, {}),
    addMember: (profileId, member) => {
      const circle = { ...emptyCircle(), ...get().circles[profileId] };
      saveCircle(profileId, { members: [...circle.members, { ...member, id: newId("member") }] });
    },
    removeMember: (profileId, id) => {
      const circle = { ...emptyCircle(), ...get().circles[profileId] };
      saveCircle(profileId, { members: circle.members.filter((member) => member.id !== id) });
    },
    addUpdate: (profileId, update) => {
      const circle = { ...emptyCircle(), ...get().circles[profileId] };
      saveCircle(profileId, {
        updates: [{ ...update, id: newId("update"), createdAt: Date.now() }, ...circle.updates].slice(0, 100),
      });
    },
    setHomeZone: (profileId, homeZone) => saveCircle(profileId, { homeZone }),
    setHeartbeat: (profileId, point) => {
      const circle = { ...emptyCircle(), ...get().circles[profileId] };
      const zone = circle.homeZone;
      const radians = (degrees: number) => (degrees * Math.PI) / 180;
      const dLat = radians(point.latitude - (zone?.latitude ?? point.latitude));
      const dLon = radians(point.longitude - (zone?.longitude ?? point.longitude));
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(radians(zone?.latitude ?? point.latitude)) *
          Math.cos(radians(point.latitude)) *
          Math.sin(dLon / 2) ** 2;
      const meters = 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      saveCircle(profileId, {
        locationConsented: true,
        locationError: null,
        heartbeat: {
          latitude: point.latitude,
          longitude: point.longitude,
          insideSafeZone: zone ? meters <= zone.radiusMeters : null,
          updatedAt: point.timestamp,
        },
      });
    },
    setLocationConsented: (profileId, consented) =>
      saveCircle(profileId, {
        locationConsented: consented,
        locationError: consented ? null : get().circles[profileId]?.locationError ?? null,
        heartbeat: consented ? get().circles[profileId]?.heartbeat ?? null : null,
        homeZone: consented ? get().circles[profileId]?.homeZone ?? null : null,
      }),
    setLocationError: (profileId, locationError) => saveCircle(profileId, { locationError }),
    setConsentVersion: (profileId, consentVersion) => saveCircle(profileId, { consentVersion }),
    removeCircle: (profileId) => {
      const circles = { ...get().circles };
      delete circles[profileId];
      storage.set(KEY, circles);
      set({ circles });
    },
    clearRemote: () => {
      const circles = Object.fromEntries(
        Object.entries(get().circles).filter(([profileId]) => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(profileId)),
      );
      storage.set(KEY, circles);
      set({ circles });
    },
    clearAll: () => {
      storage.remove(KEY);
      set({ circles: {} });
    },
  };
});

export function getCareCircle(profileId: string | null, circles: CircleState): CircleData {
  return profileId ? { ...emptyCircle(), ...circles[profileId] } : emptyCircle();
}
