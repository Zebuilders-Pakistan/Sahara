import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";
import { canManageMembers, validateCareMember } from "../_lib/care";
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
    const permission = await access(communicatorId, session.userId);
    if (!permission) return res.status(404).json({ error: "Care circle not found." });
    const members = await sql`
      SELECT m.id, m.role, m.phone, u.name, u.email, m.created_at
      FROM care_circle_members m
      JOIN users u ON u.id = m.user_id
      WHERE m.communicator_id = ${communicatorId}
      ORDER BY m.created_at`;
    return res.status(200).json({ is_owner: permission.owner_id === session.userId, current_role: permission.role, members });
  }

  if (req.method === "POST") {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (!isValidUuid(body.communicator_id)) return res.status(400).json({ error: "A valid communicator_id is required." });
    const memberError = validateCareMember(body.email, body.role, body.phone);
    if (memberError) return res.status(400).json({ error: memberError });
    const permission = await access(body.communicator_id, session.userId);
    if (!permission) return res.status(404).json({ error: "Care circle not found." });
    if (!canManageMembers(permission.owner_id === session.userId, permission.role)) {
      return res.status(403).json({ error: "Only a caregiver or family admin can manage members." });
    }

    const users = await sql`SELECT id FROM users WHERE lower(email) = ${String(body.email).trim().toLowerCase()}`;
    if (!users[0]) return res.status(404).json({ error: "That person needs a SAHAARA account before they can be added." });
    if (users[0].id === permission.owner_id) return res.status(400).json({ error: "The caregiver already owns this care circle." });
    const rows = await sql`
      INSERT INTO care_circle_members (communicator_id, user_id, role, phone)
      VALUES (${body.communicator_id}, ${users[0].id}, ${body.role}, ${typeof body.phone === "string" ? body.phone.trim() : ""})
      ON CONFLICT (communicator_id, user_id) DO UPDATE SET role = EXCLUDED.role, phone = EXCLUDED.phone
      RETURNING id, role, phone, created_at`;
    return res.status(201).json({ member: rows[0] });
  }

  if (req.method === "DELETE") {
    const memberId = req.query.id;
    const communicatorId = req.query.communicator_id;
    if (!isValidUuid(memberId) || !isValidUuid(communicatorId)) {
      return res.status(400).json({ error: "Valid member and communicator ids are required." });
    }
    const permission = await access(communicatorId, session.userId);
    if (!permission) return res.status(404).json({ error: "Care circle not found." });
    if (!canManageMembers(permission.owner_id === session.userId, permission.role)) {
      return res.status(403).json({ error: "Only a caregiver or family admin can manage members." });
    }
    const deleted = await sql`
      DELETE FROM care_circle_members
      WHERE id = ${memberId} AND communicator_id = ${communicatorId}
      RETURNING id`;
    if (!deleted[0]) return res.status(404).json({ error: "Member not found." });
    return res.status(200).json({ deleted: deleted[0].id });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
