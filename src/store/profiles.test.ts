import { beforeEach, describe, expect, it } from "vitest";
import { useProfiles } from "./profiles";

describe("remote communicator profiles", () => {
  beforeEach(() => {
    useProfiles.setState({ profiles: [], activeId: null });
  });

  it("removes remote profiles no longer returned by the account API", () => {
    useProfiles.setState({
      profiles: [
        { id: "local-profile", name: "Local", lang: "en" },
        { id: "revoked-profile", name: "Revoked", lang: "en", ownerId: "user-1", isOwner: false },
      ],
      activeId: "revoked-profile",
    });

    useProfiles.getState().mergeRemote("user-1", [
      { id: "current-profile", name: "Current", language: "ur", is_owner: false, care_role: "family_viewer" },
    ]);

    const { profiles, activeId } = useProfiles.getState();
    expect(profiles.map((profile) => profile.id)).toEqual(["local-profile", "current-profile"]);
    expect(activeId).toBe("current-profile");
    expect(profiles[1].isOwner).toBe(false);
    expect(profiles[1].careRole).toBe("family_viewer");
  });

  it("selects an account profile when the active profile is only local", () => {
    useProfiles.setState({
      profiles: [{ id: "local-profile", name: "Local", lang: "en" }],
      activeId: "local-profile",
    });

    useProfiles.getState().mergeRemote("user-1", [
      { id: "remote-profile", name: "Remote", language: "en", is_owner: true },
    ]);

    expect(useProfiles.getState().activeId).toBe("remote-profile");
  });
});
