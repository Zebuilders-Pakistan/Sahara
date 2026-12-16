import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";
import { isValidUuid, validateCardPayload, type CardPayload } from "../_lib/validate";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;

  if (req.method === "GET") {
    const cid = req.query.communicator_id;
    if (cid !== undefined) {
      if (!isValidUuid(cid)) return res.status(400).json({ error: "Invalid communicator_id." });
      const rows = await sql`
        SELECT id, communicator_id, category, role, label_en, label_ur, spoken_en, spoken_ur, image_data, audio_data
        FROM custom_cards
        WHERE owner_id = ${session.userId} AND communicator_id = ${cid}
        ORDER BY created_at`;
      return res.status(200).json({ cards: rows });
    }
    const rows = await sql`
      SELECT id, communicator_id, category, role, label_en, label_ur, spoken_en, spoken_ur, image_data, audio_data
      FROM custom_cards WHERE owner_id = ${session.userId} ORDER BY created_at`;
    return res.status(200).json({ cards: rows });
  }

  if (req.method === "POST") {
    const b = (req.body ?? {}) as CardPayload;
    const check = validateCardPayload(b, true);
    if (check.error) return res.status(check.status ?? 400).json({ error: check.error });

    if (b.communicator_id) {
      const owned = await sql`SELECT id FROM communicators WHERE id = ${b.communicator_id} AND owner_id = ${session.userId}`;
      if (!owned[0]) return res.status(404).json({ error: "Profile not found." });
    }

    const rows = await sql`
      INSERT INTO custom_cards (owner_id, communicator_id, category, role, label_en, label_ur, spoken_en, spoken_ur, image_data, audio_data)
      VALUES (${session.userId}, ${b.communicator_id ?? null}, ${b.category ?? "core"}, ${b.role ?? "object"},
              ${b.label_en!.trim()}, ${(b.label_ur ?? "").trim()}, ${b.spoken_en ?? null}, ${b.spoken_ur ?? null},
              ${b.image_data ?? null}, ${b.audio_data ?? null})
      RETURNING id, communicator_id, category, role, label_en, label_ur, spoken_en, spoken_ur, image_data, audio_data`;
    return res.status(201).json({ card: rows[0] });
  }

  if (req.method === "PUT") {
    const b = (req.body ?? {}) as CardPayload & { id?: string };
    const id = req.query.id ?? b.id;
    if (!isValidUuid(id)) return res.status(400).json({ error: "A valid card id is required." });

    const check = validateCardPayload(b, false);
    if (check.error) return res.status(check.status ?? 400).json({ error: check.error });

    const existing = await sql`
      SELECT id, communicator_id, category, role, label_en, label_ur, spoken_en, spoken_ur, image_data, audio_data
      FROM custom_cards WHERE id = ${id} AND owner_id = ${session.userId}`;
    const cur = existing[0];
    if (!cur) return res.status(404).json({ error: "Card not found." });

    const rows = await sql`
      UPDATE custom_cards
      SET category = ${b.category ?? cur.category},
          role = ${b.role ?? cur.role},
          label_en = ${b.label_en !== undefined ? b.label_en.trim() : cur.label_en},
          label_ur = ${b.label_ur !== undefined ? b.label_ur.trim() : cur.label_ur},
          spoken_en = ${b.spoken_en !== undefined ? b.spoken_en : cur.spoken_en},
          spoken_ur = ${b.spoken_ur !== undefined ? b.spoken_ur : cur.spoken_ur},
          image_data = ${b.image_data !== undefined ? b.image_data : cur.image_data},
          audio_data = ${b.audio_data !== undefined ? b.audio_data : cur.audio_data}
      WHERE id = ${id} AND owner_id = ${session.userId}
      RETURNING id, communicator_id, category, role, label_en, label_ur, spoken_en, spoken_ur, image_data, audio_data`;
    return res.status(200).json({ card: rows[0] });
  }

  if (req.method === "DELETE") {
    const id = req.query.id ?? (req.body as Record<string, unknown> | undefined)?.id;
    if (!isValidUuid(id)) return res.status(400).json({ error: "A valid card id is required." });
    const rows = await sql`DELETE FROM custom_cards WHERE id = ${id} AND owner_id = ${session.userId} RETURNING id`;
    if (!rows[0]) return res.status(404).json({ error: "Card not found." });
    return res.status(200).json({ deleted: rows[0].id });
  }

  res.status(405).json({ error: "Method not allowed" });
}
