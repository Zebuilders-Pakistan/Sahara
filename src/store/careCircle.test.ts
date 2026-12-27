import { beforeEach, describe, expect, it } from "vitest";
import { getCareCircle, useCareCircle } from "./careCircle";

describe("care-circle device data", () => {
  beforeEach(() => {
    useCareCircle.setState({ circles: {} });
  });

  it("keeps members and caregiver photo updates scoped to a profile", () => {
    const store = useCareCircle.getState();
    store.addMember("profile-a", {
      name: "Nurse",
      email: "nurse@example.com",
      phone: "+1 555 123 4567",
      role: "nurse_caregiver",
    });
    store.addUpdate("profile-a", { message: "Medication given", photo: "data:image/jpeg;base64,aGVsbG8=", author: "Nurse" });

    const circle = getCareCircle("profile-a", useCareCircle.getState().circles);
    expect(circle.members).toHaveLength(1);
    expect(circle.members[0].role).toBe("nurse_caregiver");
    expect(circle.updates[0].message).toBe("Medication given");
    expect(circle.updates[0].photo).toContain("image/jpeg");
    expect(getCareCircle("profile-b", useCareCircle.getState().circles).updates).toHaveLength(0);
  });

  it("calculates safe-zone status only after opt-in and clears coordinates when sharing stops", () => {
    const store = useCareCircle.getState();
    store.setHomeZone("profile-a", { latitude: 0, longitude: 0, radiusMeters: 50 });
    expect(getCareCircle("profile-a", useCareCircle.getState().circles).locationConsented).toBe(false);
    expect(getCareCircle("profile-a", useCareCircle.getState().circles).heartbeat).toBeNull();
    store.setLocationConsented("profile-a", true);
    store.setHeartbeat("profile-a", { latitude: 0.0001, longitude: 0, timestamp: 123 });
    expect(getCareCircle("profile-a", useCareCircle.getState().circles).heartbeat?.insideSafeZone).toBe(true);

    useCareCircle.getState().setHeartbeat("profile-a", { latitude: 0.01, longitude: 0, timestamp: 456 });
    expect(getCareCircle("profile-a", useCareCircle.getState().circles).heartbeat?.insideSafeZone).toBe(false);

    useCareCircle.getState().setLocationConsented("profile-a", false);
    const stopped = getCareCircle("profile-a", useCareCircle.getState().circles);
    expect(stopped.locationConsented).toBe(false);
    expect(stopped.heartbeat).toBeNull();
    expect(stopped.homeZone).toBeNull();
  });
});
