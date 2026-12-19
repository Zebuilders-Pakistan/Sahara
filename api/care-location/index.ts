import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";
import { canShareLocation, canViewLocationCoordinates, distanceInMeters, validCoordinates } from "../_lib/care";
import { isValidUuid } from "../_lib/validate";

async function access(communicatorId: string, userId: string) {
  const rows = await sql`
    SELECT c.owner_id, c.settings, m.role
    FROM communicators c
    LEFT JOIN care_circle_members m ON m.communicator_id = c.id AND m.user_id = ${userId}
    WHERE c.id = ${communicatorId}
      AND (c.owner_id = ${userId} OR m.user_id = ${userId})`;
  return rows[0] as { owner_id: string; settings: Record<string, unknown>; role: string | null } | undefined;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;

  if (req.method === "GET") {
    const communicatorId = req.query.communicator_id;
    if (!isValidUuid(communicatorId)) return res.status(400).json({ error: "A valid communicator_id is required." });
    const permission = await access(communicatorId, session.userId);
    if (!permission) return res.status(404).json({ error: "Care circle not found." });
    const rows = await sql`
      SELECT consented, latitude, longitude, inside_safe_zone, consent_version, updated_at
      FROM location_heartbeats WHERE communicator_id = ${communicatorId}`;
    const heartbeat = rows[0];
    const canViewCoordinates = canViewLocationCoordinates(permission.owner_id === session.userId, permission.role);
    return res.status(200).json({
      home_zone: canViewCoordinates ? permission.settings?.home_zone ?? null : null,
      heartbeat: heartbeat?.consented
        ? canViewCoordinates
          ? heartbeat
          : { consented: true, inside_safe_zone: heartbeat.inside_safe_zone, updated_at: heartbeat.updated_at }
        : heartbeat
          ? { consented: false, updated_at: heartbeat.updated_at }
          : null,
      consent_version: heartbeat ? Number(heartbeat.consent_version) : 0,
    });
  }

  if (req.method === "POST") {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (!isValidUuid(body.communicator_id)) return res.status(400).json({ error: "A valid communicator_id is required." });
    const permission = await access(body.communicator_id, session.userId);
    if (!permission) return res.status(404).json({ error: "Care circle not found." });

    if (body.action === "set_home_zone") {
      if (permission.owner_id !== session.userId) return res.status(403).json({ error: "Only the caregiver can set the home safe zone." });
      if (!validCoordinates(body.latitude, body.longitude) || typeof body.radius_m !== "number" || !Number.isFinite(body.radius_m) || body.radius_m < 20 || body.radius_m > 5000) {
        return res.status(400).json({ error: "Valid home coordinates and a 20–5000 metre radius are required." });
      }
      const settings = { ...(permission.settings ?? {}), home_zone: { latitude: body.latitude, longitude: body.longitude, radius_m: body.radius_m } };
      await sql`UPDATE communicators SET settings = ${JSON.stringify(settings)}::jsonb WHERE id = ${body.communicator_id} AND owner_id = ${session.userId}`;
      return res.status(200).json({ home_zone: settings.home_zone });
    }

    if (!canShareLocation(permission.owner_id === session.userId, permission.role)) {
      return res.status(403).json({ error: "Only the caregiver or nurse can update location consent." });
    }
    if (body.consented === false) {
      if (!Number.isSafeInteger(body.consent_version) || (body.consent_version as number) < 0 || body.consent_version === Number.MAX_SAFE_INTEGER) {
        return res.status(400).json({ error: "The current location consent version is required." });
      }
      const rows = await sql`
        INSERT INTO location_heartbeats (communicator_id, consented, latitude, longitude, inside_safe_zone, consent_version)
        VALUES (${body.communicator_id}, false, NULL, NULL, NULL, ${(body.consent_version as number) + 1})
        ON CONFLICT (communicator_id) DO UPDATE
        SET consented = false, latitude = NULL, longitude = NULL, inside_safe_zone = NULL,
            consent_version = location_heartbeats.consent_version + 1, updated_at = now()
        WHERE location_heartbeats.consent_version = ${body.consent_version}
        RETURNING consented, consent_version, updated_at`;
      if (!rows[0]) return res.status(409).json({ error: "Location consent changed. Refresh the care circle before stopping sharing." });
      await sql`UPDATE communicators SET settings = settings - 'home_zone' WHERE id = ${body.communicator_id}`;
      return res.status(200).json({ heartbeat: rows[0], consent_version: Number(rows[0].consent_version) });
    }

    if (
      body.consented !== true ||
      !validCoordinates(body.latitude, body.longitude) ||
      !Number.isSafeInteger(body.consent_version) ||
      (body.consent_version as number) < 0
    ) {
      return res.status(400).json({ error: "Explicit location consent, a current consent version and valid coordinates are required." });
    }
    const zone = permission.settings?.home_zone as { latitude?: number; longitude?: number; radius_m?: number } | undefined;
    const inside =
      zone &&
      typeof zone.latitude === "number" &&
      typeof zone.longitude === "number" &&
      typeof zone.radius_m === "number"
        ? distanceInMeters(zone.latitude, zone.longitude, body.latitude, body.longitude as number) <= zone.radius_m
        : null;
    const rows = await sql`
      INSERT INTO location_heartbeats (communicator_id, consented, latitude, longitude, inside_safe_zone, consent_version)
      VALUES (${body.communicator_id}, true, ${body.latitude}, ${body.longitude}, ${inside}, ${body.consent_version})
      ON CONFLICT (communicator_id) DO UPDATE
      SET consented = true, latitude = EXCLUDED.latitude, longitude = EXCLUDED.longitude,
          inside_safe_zone = EXCLUDED.inside_safe_zone, updated_at = now()
      WHERE location_heartbeats.consent_version = EXCLUDED.consent_version
      RETURNING consented, latitude, longitude, inside_safe_zone, consent_version, updated_at`;
    if (!rows[0]) return res.status(409).json({ error: "Location consent changed. Re-enable sharing to resume updates." });
    return res.status(200).json({ heartbeat: rows[0], consent_version: Number(rows[0].consent_version) });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
