import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";
import { isValidUuid, validateName } from "../_lib/validate";

function parseCardIds(raw: unknown): string[] | null {
  if (!Array.isArray(raw) || raw.length > 200) return null;
  if (!raw.every((x) => typeof x === "string" && x.length > 0 && x.length <= 80)) return null;
  return raw;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;

  if (req.method === "GET") {
    const cid = req.query.communicator_id;
    if (!isValidUuid(cid)) return res.status(400).json({ error: "A valid communicator_id is required." });
    const rows = await sql`
      SELECT b.id, b.communicator_id, b.name, b.card_ids
      FROM boards b
      JOIN communicators c ON c.id = b.communicator_id
      WHERE b.communicator_id = ${cid} AND c.owner_id = ${session.userId}
      ORDER BY b.name`;
    return res.status(200).json({ boards: rows });
  }

  if (req.method === "POST") {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (!isValidUuid(body.communicator_id)) return res.status(400).json({ error: "A valid communicator_id is required." });
    const nameErr = validateName(body.name, 60);
    if (nameErr) return res.status(400).json({ error: nameErr });
    const cardIds = body.card_ids === undefined ? [] : parseCardIds(body.card_ids);
    if (!cardIds) return res.status(400).json({ error: "card_ids must be an array of card ids." });

    const owned = await sql`SELECT id FROM communicators WHERE id = ${body.communicator_id} AND owner_id = ${session.userId}`;
    if (!owned[0]) return res.status(404).json({ error: "Profile not found." });

    const rows = await sql`
      INSERT INTO boards (communicator_id, name, card_ids)
      VALUES (${body.communicator_id}, ${(body.name as string).trim()}, ${cardIds})
      RETURNING id, communicator_id, name, card_ids`;
    return res.status(201).json({ board: rows[0] });
  }

  if (req.method === "PUT") {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const id = req.query.id ?? body.id;
    if (!isValidUuid(id)) return res.status(400).json({ error: "A valid board id is required." });

    const existing = await sql`
      SELECT b.id, b.name, b.card_ids
      FROM boards b
      JOIN communicators c ON c.id = b.communicator_id
      WHERE b.id = ${id} AND c.owner_id = ${session.userId}`;
    if (!existing[0]) return res.status(404).json({ error: "Board not found." });

    const nextName = body.name !== undefined ? String(body.name).trim() : existing[0].name;
    if (!nextName || nextName.length > 60) return res.status(400).json({ error: "Name must be 1–60 characters." });
    const nextCards = body.card_ids !== undefined ? parseCardIds(body.card_ids) : (existing[0].card_ids as string[]);
    if (!nextCards) return res.status(400).json({ error: "card_ids must be an array of card ids." });

    const rows = await sql`
      UPDATE boards b
      SET name = ${nextName}, card_ids = ${nextCards}
      FROM communicators c
      WHERE b.id = ${id} AND b.communicator_id = c.id AND c.owner_id = ${session.userId}
      RETURNING b.id, b.communicator_id, b.name, b.card_ids`;
    return res.status(200).json({ board: rows[0] });
  }

  if (req.method === "DELETE") {
    const id = req.query.id ?? (req.body as Record<string, unknown> | undefined)?.id;
    if (!isValidUuid(id)) return res.status(400).json({ error: "A valid board id is required." });
    const rows = await sql`
      DELETE FROM boards b
      USING communicators c
      WHERE b.id = ${id} AND b.communicator_id = c.id AND c.owner_id = ${session.userId}
      RETURNING b.id`;
    if (!rows[0]) return res.status(404).json({ error: "Board not found." });
    return res.status(200).json({ deleted: rows[0].id });
  }

  res.status(405).json({ error: "Method not allowed" });
}
