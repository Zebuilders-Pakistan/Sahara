import { useEffect, useState } from "react";
import { location, photos } from "@/adapters";
import { Badge, Button, ConfirmButton, Notice, Panel, Section, SelectField, TextField } from "@/components/ui";
import { useT } from "@/i18n";
import { api } from "@/lib/api";
import {
  getCareCircle,
  useCareCircle,
  type CareMember,
  type CareRole,
  type CareUpdate,
  type HomeZone,
  type LocationHeartbeat,
} from "@/store/careCircle";
import { useAuth } from "@/store/auth";
import { useProfiles } from "@/store/profiles";

interface RemoteCircle {
  members: CareMember[];
  updates: CareUpdate[];
  homeZone: HomeZone | null;
  heartbeat: LocationHeartbeat | null;
  locationConsented: boolean;
  consentVersion: number;
  isOwner: boolean;
  currentRole: CareRole | null;
}

const isUuid = (value: string | null): value is string =>
  Boolean(value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value));

export function FamilyCareCircle() {
  const t = useT();
  const roleOptions: { value: CareRole; label: string }[] = [
    { value: "family_admin", label: t("roleFamilyAdmin") },
    { value: "nurse_caregiver", label: t("roleNurseCaregiver") },
    { value: "family_viewer", label: t("roleFamilyViewer") },
  ];
  const profileId = useProfiles((state) => state.activeId);
  const user = useAuth((state) => state.user);
  const cloudProfileId = user && !user.isDemo && isUuid(profileId) ? profileId : null;
  const circles = useCareCircle((state) => state.circles);
  const addMember = useCareCircle((state) => state.addMember);
  const removeMember = useCareCircle((state) => state.removeMember);
  const addUpdate = useCareCircle((state) => state.addUpdate);
  const setHomeZone = useCareCircle((state) => state.setHomeZone);
  const setLocationConsented = useCareCircle((state) => state.setLocationConsented);
  const setHeartbeat = useCareCircle((state) => state.setHeartbeat);
  const setStoredLocationError = useCareCircle((state) => state.setLocationError);
  const setStoredConsentVersion = useCareCircle((state) => state.setConsentVersion);
  const circle = getCareCircle(profileId, circles);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<CareRole>("family_viewer");
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [radius, setRadius] = useState(100);
  const [error, setError] = useState("");
  const [feedError, setFeedError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [locationBusy, setLocationBusy] = useState(false);
  const [remoteCircle, setRemoteCircle] = useState<RemoteCircle | null>(null);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteError, setRemoteError] = useState("");

  useEffect(() => {
    if (!cloudProfileId) {
      setRemoteCircle(null);
      setRemoteLoading(false);
      setRemoteError("");
      return;
    }

    let active = true;
    setRemoteCircle(null);
    setRemoteLoading(true);
    setRemoteError("");
    Promise.all([
      api<{
        is_owner: boolean;
        current_role: CareRole | null;
        members: CareMember[];
      }>(`/care-circle?communicator_id=${cloudProfileId}`),
      api<{ updates: Array<{ id: string; message: string; photo_data: string | null; created_at: string; author_name: string }> }>(
        `/care-updates?communicator_id=${cloudProfileId}`,
      ),
      api<{
        home_zone: { latitude: number; longitude: number; radius_m: number } | null;
        consent_version: number;
        heartbeat: {
          consented: boolean;
          latitude?: number;
          longitude?: number;
          inside_safe_zone?: boolean | null;
          updated_at: string;
        } | null;
      }>(`/care-location?communicator_id=${cloudProfileId}`),
    ])
      .then(([membersResult, updatesResult, locationResult]) => {
        if (!active) return;
        const remoteHeartbeat = locationResult.heartbeat;
        const heartbeat = remoteHeartbeat?.consented
          ? {
              latitude: typeof remoteHeartbeat.latitude === "number" ? remoteHeartbeat.latitude : undefined,
              longitude: typeof remoteHeartbeat.longitude === "number" ? remoteHeartbeat.longitude : undefined,
              insideSafeZone: remoteHeartbeat.inside_safe_zone ?? null,
              updatedAt: new Date(remoteHeartbeat.updated_at).getTime(),
            }
          : null;
        setRemoteCircle({
          members: membersResult.members,
          updates: updatesResult.updates.map((update) => ({
            id: update.id,
            message: update.message,
            photo: update.photo_data,
            author: update.author_name,
            createdAt: new Date(update.created_at).getTime(),
          })),
          homeZone: locationResult.home_zone
            ? {
                latitude: locationResult.home_zone.latitude,
                longitude: locationResult.home_zone.longitude,
                radiusMeters: locationResult.home_zone.radius_m,
              }
            : null,
          heartbeat,
          locationConsented: Boolean(remoteHeartbeat?.consented),
          consentVersion: locationResult.consent_version,
          isOwner: membersResult.is_owner,
          currentRole: membersResult.current_role,
        });
        if (profileId) {
          setStoredConsentVersion(profileId, locationResult.consent_version);
          if (!remoteHeartbeat?.consented) setLocationConsented(profileId, false);
        }
      })
      .catch((reason: unknown) => {
        if (active) setRemoteError(reason instanceof Error ? reason.message : "Care circle could not be loaded.");
      })
      .finally(() => {
        if (active) setRemoteLoading(false);
      });

    return () => {
      active = false;
    };
  }, [cloudProfileId, profileId, setLocationConsented, setStoredConsentVersion]);

  const remoteReady = Boolean(remoteCircle);
  useEffect(() => {
    if (!cloudProfileId || !remoteReady) return;
    let active = true;
    const refresh = async () => {
      try {
        const [updatesResult, locationResult] = await Promise.all([
          api<{ updates: Array<{ id: string; message: string; photo_data: string | null; created_at: string; author_name: string }> }>(
            `/care-updates?communicator_id=${cloudProfileId}`,
          ),
          api<{
            home_zone: { latitude: number; longitude: number; radius_m: number } | null;
            consent_version: number;
            heartbeat: {
              consented: boolean;
              latitude?: number;
              longitude?: number;
              inside_safe_zone?: boolean | null;
              updated_at: string;
            } | null;
          }>(`/care-location?communicator_id=${cloudProfileId}`),
        ]);
        if (!active) return;
        const remoteHeartbeat = locationResult.heartbeat;
        const heartbeat = remoteHeartbeat?.consented
          ? {
              latitude: typeof remoteHeartbeat.latitude === "number" ? remoteHeartbeat.latitude : undefined,
              longitude: typeof remoteHeartbeat.longitude === "number" ? remoteHeartbeat.longitude : undefined,
              insideSafeZone: remoteHeartbeat.inside_safe_zone ?? null,
              updatedAt: new Date(remoteHeartbeat.updated_at).getTime(),
            }
          : null;
        setRemoteCircle((current) =>
          current
            ? {
                ...current,
                updates: updatesResult.updates.map((update) => ({
                  id: update.id,
                  message: update.message,
                  photo: update.photo_data,
                  author: update.author_name,
                  createdAt: new Date(update.created_at).getTime(),
                })),
                homeZone: locationResult.home_zone
                  ? {
                      latitude: locationResult.home_zone.latitude,
                      longitude: locationResult.home_zone.longitude,
                      radiusMeters: locationResult.home_zone.radius_m,
                    }
                  : null,
                heartbeat,
                locationConsented: Boolean(remoteHeartbeat?.consented),
                consentVersion: locationResult.consent_version,
              }
            : current,
        );
        if (profileId) {
          setStoredConsentVersion(profileId, locationResult.consent_version);
          if (!remoteHeartbeat?.consented) setLocationConsented(profileId, false);
        }
        setRemoteError("");
      } catch (reason) {
        if (active) setRemoteError(reason instanceof Error ? reason.message : t("careCircleUnavailable"));
      }
    };
    const interval = window.setInterval(refresh, 30_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [cloudProfileId, remoteReady, profileId, setLocationConsented, setStoredConsentVersion]);

  const visibleCircle = remoteCircle
    ? {
        ...circle,
        members: remoteCircle.members,
        updates: remoteCircle.updates,
        homeZone: remoteCircle.homeZone,
        heartbeat: remoteCircle.heartbeat,
        locationConsented: remoteCircle.locationConsented,
      }
    : cloudProfileId
      ? getCareCircle(null, {})
      : circle;
  const canManageMembers = !cloudProfileId || remoteCircle?.isOwner || remoteCircle?.currentRole === "family_admin";
  const canPostUpdates =
    !cloudProfileId ||
    remoteCircle?.isOwner ||
    remoteCircle?.currentRole === "family_admin" ||
    remoteCircle?.currentRole === "nurse_caregiver";
  const canManageLocation =
    !cloudProfileId || remoteCircle?.isOwner || remoteCircle?.currentRole === "nurse_caregiver";
  const canSetHomeZone = !cloudProfileId || remoteCircle?.isOwner;

  const deleteMember = async (id: string) => {
    if (!profileId || !canManageMembers) return;
    if (cloudProfileId) {
      try {
        await api(`/care-circle?communicator_id=${cloudProfileId}&id=${id}`, { method: "DELETE" });
        setRemoteCircle((current) => current && { ...current, members: current.members.filter((member) => member.id !== id) });
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : t("careCircleUnavailable"));
      }
      return;
    }
    removeMember(profileId, id);
  };

  const submitMember = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!profileId || !name.trim() || !canManageMembers || (cloudProfileId && !remoteCircle)) return;
    if (phone && !/^\+?[\d\s()-]{7,20}$/.test(phone.trim())) {
      setError(t("invalidPhone"));
      return;
    }
    if (visibleCircle.members.some((member) => member.email.toLowerCase() === email.trim().toLowerCase())) {
      setError(t("duplicateCareMember"));
      return;
    }
    if (cloudProfileId) {
      try {
        const result = await api<{ member: { id: string; role: CareRole; phone: string } }>("/care-circle", {
          method: "POST",
          body: JSON.stringify({ communicator_id: cloudProfileId, email: email.trim(), phone: phone.trim(), role }),
        });
        setRemoteCircle((current) =>
          current
            ? {
                ...current,
                members: [
                  ...current.members,
                  { id: result.member.id, role: result.member.role, phone: result.member.phone, name: name.trim(), email: email.trim() },
                ],
              }
            : current,
        );
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : t("careCircleUnavailable"));
        return;
      }
    } else {
      addMember(profileId, { name: name.trim(), email: email.trim(), phone: phone.trim(), role });
    }
    setName("");
    setEmail("");
    setPhone("");
    setError("");
  };

  const postUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!profileId || !message.trim() || !canPostUpdates || (cloudProfileId && !remoteCircle)) return;
    if (cloudProfileId) {
      try {
        const result = await api<{ update: { id: string; message: string; photo_data: string | null; created_at: string } }>(
          "/care-updates",
          {
            method: "POST",
            body: JSON.stringify({ communicator_id: cloudProfileId, message: message.trim(), photo_data: photo }),
          },
        );
        setRemoteCircle((current) =>
          current
            ? {
                ...current,
                updates: [
                  {
                    id: result.update.id,
                    message: result.update.message,
                    photo: result.update.photo_data,
                    author: user?.name ?? t("caregiver"),
                    createdAt: new Date(result.update.created_at).getTime(),
                  },
                  ...current.updates,
                ].slice(0, 100),
              }
            : current,
        );
      } catch (reason) {
        setFeedError(reason instanceof Error ? reason.message : t("careCircleUnavailable"));
        return;
      }
    } else {
      addUpdate(profileId, { message: message.trim(), photo, author: user?.name ?? t("caregiver") });
    }
    setMessage("");
    setPhoto(null);
    setFeedError("");
  };

  const choosePhoto = async () => {
    setPhoto(await photos.pick());
  };

  const syncRemoteLocation = async () => {
    if (!cloudProfileId) return;
    const result = await api<{
      home_zone: { latitude: number; longitude: number; radius_m: number } | null;
      consent_version: number;
      heartbeat: {
        consented: boolean;
        latitude?: number;
        longitude?: number;
        inside_safe_zone?: boolean | null;
        updated_at: string;
      } | null;
    }>(`/care-location?communicator_id=${cloudProfileId}`);
    const remoteHeartbeat = result.heartbeat;
    const heartbeat = remoteHeartbeat?.consented
      ? {
          latitude: typeof remoteHeartbeat.latitude === "number" ? remoteHeartbeat.latitude : undefined,
          longitude: typeof remoteHeartbeat.longitude === "number" ? remoteHeartbeat.longitude : undefined,
          insideSafeZone: remoteHeartbeat.inside_safe_zone ?? null,
          updatedAt: new Date(remoteHeartbeat.updated_at).getTime(),
        }
      : null;
    setRemoteCircle((current) => current && {
      ...current,
      homeZone: result.home_zone
        ? {
            latitude: result.home_zone.latitude,
            longitude: result.home_zone.longitude,
            radiusMeters: result.home_zone.radius_m,
          }
        : null,
      heartbeat,
      locationConsented: Boolean(remoteHeartbeat?.consented),
      consentVersion: result.consent_version,
    });
    if (profileId) {
      setStoredConsentVersion(profileId, result.consent_version);
      if (!remoteHeartbeat?.consented) setLocationConsented(profileId, false);
    }
  };

  const defineHomeZone = async () => {
    if (!profileId || !canSetHomeZone || (cloudProfileId && !remoteCircle)) return;
    try {
      setLocationError("");
      const point = await location.current();
      if (cloudProfileId) {
        await api("/care-location", {
          method: "POST",
          body: JSON.stringify({
            action: "set_home_zone",
            communicator_id: cloudProfileId,
            latitude: point.latitude,
            longitude: point.longitude,
            radius_m: radius,
          }),
        });
        setRemoteCircle((current) => current && {
          ...current,
          homeZone: { latitude: point.latitude, longitude: point.longitude, radiusMeters: radius },
        });
      }
      setHomeZone(profileId, { latitude: point.latitude, longitude: point.longitude, radiusMeters: radius });
      setStoredLocationError(profileId, null);
    } catch (reason) {
      setLocationError(reason instanceof Error ? reason.message : t("locationUnavailable"));
    }
  };

  const toggleLocation = async () => {
    if (!profileId || !canManageLocation || (cloudProfileId && !remoteCircle)) return;
    setLocationError("");
    setStoredLocationError(profileId, null);
    const enabled = !visibleCircle.locationConsented;
    setLocationBusy(true);
    try {
      if (enabled) {
        const point = await location.current();
        if (cloudProfileId) {
          const result = await api<{
            consent_version: number;
            heartbeat: {
              latitude: number;
              longitude: number;
              inside_safe_zone: boolean | null;
              updated_at: string;
            };
          }>("/care-location", {
            method: "POST",
            body: JSON.stringify({
              communicator_id: cloudProfileId,
              consented: true,
              latitude: point.latitude,
              longitude: point.longitude,
              consent_version: remoteCircle?.consentVersion ?? circle.consentVersion,
            }),
          });
          setStoredConsentVersion(profileId, result.consent_version);
          setRemoteCircle((current) => current && {
            ...current,
            locationConsented: true,
            consentVersion: result.consent_version,
            heartbeat: {
              latitude: result.heartbeat.latitude,
              longitude: result.heartbeat.longitude,
              insideSafeZone: result.heartbeat.inside_safe_zone,
              updatedAt: new Date(result.heartbeat.updated_at).getTime(),
            },
          });
        }
        setLocationConsented(profileId, true);
        setHeartbeat(profileId, point);
      } else {
        setLocationConsented(profileId, false);
        setRemoteCircle((current) => current && {
          ...current,
          locationConsented: false,
          heartbeat: null,
          homeZone: null,
        });
        if (cloudProfileId) {
          const result = await api<{ consent_version: number }>("/care-location", {
            method: "POST",
            body: JSON.stringify({
              communicator_id: cloudProfileId,
              consented: false,
              consent_version: remoteCircle?.consentVersion ?? circle.consentVersion,
            }),
          });
          setStoredConsentVersion(profileId, result.consent_version);
          setRemoteCircle((current) => current && { ...current, consentVersion: result.consent_version });
        }
      }
    } catch (reason) {
      await syncRemoteLocation().catch(() => undefined);
      setLocationError(reason instanceof Error ? reason.message : t("careCircleUnavailable"));
    } finally {
      setLocationBusy(false);
    }
  };

  const dialableMembers = visibleCircle.members.filter((member) => member.phone);

  return (
    <Section title={t("familyCareCircle")}>
      {!profileId && <Notice tone="warning">{t("noProfiles")}</Notice>}
      {remoteLoading && <Notice>{t("loadingCareCircle")}</Notice>}
      {remoteError && <Notice tone="error">{remoteError}</Notice>}
      <div className="space-y-4">
        <Panel className="space-y-4">
          <p className="text-base opacity-80">{t("familyCareIntro")}</p>
          <Panel as="form" onSubmit={submitMember} className="space-y-3">
            <h3 className="text-xl font-bold">{t("addCareMember")}</h3>
            <TextField label={t("contactName")} value={name} onChange={(event) => setName(event.target.value)} required maxLength={60} disabled={!profileId || !canManageMembers} />
            <TextField label={t("contactEmail")} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} disabled={!profileId || !canManageMembers} />
            <TextField label={t("contactPhone")} type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={20} disabled={!profileId || !canManageMembers} />
            <SelectField label={t("careRole")} options={roleOptions} value={role} onChange={setRole} disabled={!profileId || !canManageMembers} />
            {error && <Notice tone="error">{error}</Notice>}
            <Button type="submit" disabled={!profileId || !canManageMembers || Boolean(cloudProfileId && !remoteCircle) || !name.trim() || !email.trim()}>{t("addCareMember")}</Button>
          </Panel>

          {visibleCircle.members.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {visibleCircle.members.map((member) => (
                <Panel as="li" key={member.id} className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-bold">{member.name}</p>
                    <p className="truncate text-sm opacity-75">{member.email || t("noEmailAdded")}</p>
                    {member.phone && <a className="text-sm font-bold text-royal underline" href={`tel:${member.phone.replace(/[^\d+]/g, "")}`}>{member.phone}</a>}
                  </div>
                  <Badge tone="muted">{roleOptions.find((option) => option.value === member.role)?.label}</Badge>
                  {canManageMembers && (
                    <ConfirmButton
                      variant="danger"
                      confirmText={t("areYouSure")}
                      yesText={t("yes")}
                      cancelText={t("cancel")}
                      onConfirm={() => void deleteMember(member.id)}
                    >
                      {t("removeCareMember")}
                    </ConfirmButton>
                  )}
                </Panel>
              ))}
            </ul>
          ) : <p className="rounded-xl bg-c-core p-3">{t("noCareMembers")}</p>}

          {dialableMembers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {dialableMembers.map((member) => (
                <a
                  key={member.id}
                  href={`tel:${member.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex min-h-12 items-center rounded-xl bg-teal px-4 py-3 font-bold text-white"
                >
                  {member.role === "nurse_caregiver" ? t("callNurse") : `${t("call")} ${member.name}`}
                </a>
              ))}
            </div>
          )}
        </Panel>

        <Panel as="form" onSubmit={postUpdate} className="space-y-3">
          <h3 className="text-xl font-bold">{t("careUpdates")}</h3>
          <label className="block font-bold">
            <span className="mb-1 block">{t("updateMessage")}</span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={500}
              required
              rows={2}
              disabled={!profileId || !canPostUpdates}
              className="min-h-12 w-full rounded-xl border-2 border-line bg-white p-3 text-lg"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="secondary" onClick={choosePhoto} disabled={!profileId || !canPostUpdates}>{photo ? t("changePhoto") : t("attachPhoto")}</Button>
            {photo && <img src={photo} alt={t("updatePhoto")} className="h-16 w-16 rounded-lg object-cover" />}
            <Button type="submit" disabled={!message.trim() || !canPostUpdates || Boolean(cloudProfileId && !remoteCircle)}>{t("postUpdate")}</Button>
          </div>
          {feedError && <Notice tone="error">{feedError}</Notice>}
          {!canPostUpdates && <p className="text-sm opacity-70">{t("careUpdatesViewOnly")}</p>}
          {visibleCircle.updates.length > 0 ? (
            <ul className="space-y-3">
              {visibleCircle.updates.map((update) => (
                <li key={update.id} className="rounded-xl border border-line p-3">
                  <p className="text-lg font-bold">{update.message}</p>
                  <p className="text-sm opacity-70">{update.author} · {new Date(update.createdAt).toLocaleString()}</p>
                  {update.photo && <img src={update.photo} alt={t("updatePhoto")} className="mt-2 max-h-48 rounded-xl object-cover" />}
                </li>
              ))}
            </ul>
          ) : <p className="rounded-xl bg-c-core p-3">{t("noCareUpdates")}</p>}
        </Panel>

        <Panel className="space-y-3">
          <h3 className="text-xl font-bold">{t("safeZoneLocation")}</h3>
          <p className="text-base opacity-80">{t("locationPrivacy")}</p>
          <label className="block font-bold">
            <span className="mb-1 block">{t("safeZoneRadius")}</span>
            <input
              type="number"
              min={20}
              max={5000}
              step={10}
              value={radius}
              onChange={(event) => setRadius(Number(event.target.value))}
              disabled={!profileId}
              className="min-h-12 w-full rounded-xl border-2 border-line bg-white p-3 text-lg sm:max-w-48"
            />
          </label>
          <Button variant="secondary" onClick={defineHomeZone} disabled={!profileId || !canSetHomeZone || Boolean(cloudProfileId && !remoteCircle) || !Number.isFinite(radius) || radius < 20 || radius > 5000}>{t("setHomeZone")}</Button>
          <Button variant={visibleCircle.locationConsented ? "danger" : "primary"} onClick={toggleLocation} disabled={!profileId || !canManageLocation || locationBusy || Boolean(cloudProfileId && !remoteCircle)}>
            {visibleCircle.locationConsented ? t("stopSharingLocation") : t("shareLocation")}
          </Button>
          {visibleCircle.locationConsented && <Notice>{t("locationSharingOn")}</Notice>}
          {visibleCircle.homeZone && <p>{t("homeZoneSet")} ({visibleCircle.homeZone.radiusMeters} m)</p>}
          {(locationError || visibleCircle.locationError) && <Notice tone="error">{locationError || visibleCircle.locationError}</Notice>}
          {visibleCircle.heartbeat && visibleCircle.locationConsented ? (
            <div className="rounded-xl bg-c-core p-3" aria-live="polite">
              <p className="text-lg font-bold">
                {visibleCircle.heartbeat.insideSafeZone === null
                  ? t("locationWaitingForZone")
                  : visibleCircle.heartbeat.insideSafeZone
                    ? `✅ ${t("insideHomeZone")}`
                    : `⚠️ ${t("outsideHomeZone")}`}
              </p>
              {typeof visibleCircle.heartbeat.latitude === "number" && typeof visibleCircle.heartbeat.longitude === "number" && (
                <p className="text-sm">{visibleCircle.heartbeat.latitude.toFixed(5)}, {visibleCircle.heartbeat.longitude.toFixed(5)}</p>
              )}
              <p className="text-sm opacity-70">{t("lastSeen")}: {new Date(visibleCircle.heartbeat.updatedAt).toLocaleString()}</p>
            </div>
          ) : <p className="rounded-xl bg-c-core p-3">{t("locationNotShared")}</p>}
        </Panel>
      </div>
    </Section>
  );
}
