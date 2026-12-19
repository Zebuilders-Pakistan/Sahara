import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";
import { canPostCareUpdates, validateCareUpdate } from "../_lib/care";
import { isValidUuid } from "../_lib/validate";

async function access(communicatorId: string, userId: string) {
  const rows = await sql`
    SELECT c.owner_id, m.role
    FROM communicators c
    LEFT JOIN care_circle_members m ON m.communicator_id = c.id AND m.user_id = ${userId}
    WHERE c.id = ${communicatorId}
      AND (c.owner_id = ${userId} OR m.user_id = ${userId})`;
  return rows[0] as { owner_id: string; role: string | null } | undefined;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;

  if (req.method === "GET") {
    const communicatorId = req.query.communicator_id;
    if (!isValidUuid(communicatorId)) return res.status(400).json({ error: "A valid communicator_id is required." });
    if (!(await access(communicatorId, session.userId))) return res.status(404).json({ error: "Care circle not found." });
    const updates = await sql`
      SELECT u.id, u.message, u.photo_data, u.created_at, a.name AS author_name
      FROM care_updates u
      JOIN users a ON a.id = u.author_id
      WHERE u.communicator_id = ${communicatorId}
      ORDER BY u.created_at DESC
      LIMIT 100`;
    return res.status(200).json({ updates });
  }

  if (req.method === "POST") {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (!isValidUuid(body.communicator_id)) return res.status(400).json({ error: "A valid communicator_id is required." });
    const error = validateCareUpdate(body.message, body.photo_data);
    if (error) return res.status(error === "Photo is too large." ? 413 : 400).json({ error });
    const permission = await access(body.communicator_id, session.userId);
    if (!permission) return res.status(404).json({ error: "Care circle not found." });
    if (!canPostCareUpdates(permission.owner_id === session.userId, permission.role)) {
      return res.status(403).json({ error: "Only a caregiver or nurse can post updates." });
    }
    const rows = await sql`
      INSERT INTO care_updates (communicator_id, author_id, message, photo_data)
      VALUES (${body.communicator_id}, ${session.userId}, ${(body.message as string).trim()}, ${body.photo_data ?? null})
      RETURNING id, message, photo_data, created_at`;
    return res.status(201).json({ update: rows[0] });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
