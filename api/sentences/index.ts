import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";
import { isValidUuid } from "../_lib/validate";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;

  if (req.method === "GET") {
    const cid = req.query.communicator_id;
    if (!isValidUuid(cid)) return res.status(400).json({ error: "A valid communicator_id is required." });
    const rows = await sql`
      SELECT s.id, s.communicator_id, s.card_ids, s.created_at
      FROM saved_sentences s
      JOIN communicators c ON c.id = s.communicator_id
      WHERE s.communicator_id = ${cid} AND c.owner_id = ${session.userId}
      ORDER BY s.created_at DESC
      LIMIT 100`;
    return res.status(200).json({ sentences: rows });
  }

  if (req.method === "POST") {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (!isValidUuid(body.communicator_id)) return res.status(400).json({ error: "A valid communicator_id is required." });
    if (!Array.isArray(body.card_ids) || body.card_ids.length === 0 || body.card_ids.length > 30) {
      return res.status(400).json({ error: "card_ids must be a non-empty array (max 30)." });
    }
    if (!body.card_ids.every((x) => typeof x === "string" && x.length > 0 && x.length <= 80)) {
      return res.status(400).json({ error: "Invalid card id in card_ids." });
    }

    const owned = await sql`SELECT id FROM communicators WHERE id = ${body.communicator_id} AND owner_id = ${session.userId}`;
    if (!owned[0]) return res.status(404).json({ error: "Profile not found." });

    const rows = await sql`
      INSERT INTO saved_sentences (communicator_id, card_ids)
      VALUES (${body.communicator_id}, ${body.card_ids})
      RETURNING id, communicator_id, card_ids, created_at`;
    return res.status(201).json({ sentence: rows[0] });
  }

  if (req.method === "DELETE") {
    const id = req.query.id ?? (req.body as Record<string, unknown> | undefined)?.id;
    if (!isValidUuid(id)) return res.status(400).json({ error: "A valid sentence id is required." });
    const rows = await sql`
      DELETE FROM saved_sentences s
      USING communicators c
      WHERE s.id = ${id} AND s.communicator_id = c.id AND c.owner_id = ${session.userId}
      RETURNING s.id`;
    if (!rows[0]) return res.status(404).json({ error: "Saved sentence not found." });
    return res.status(200).json({ deleted: rows[0].id });
  }

  res.status(405).json({ error: "Method not allowed" });
}
