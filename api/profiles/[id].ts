import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";
import { isValidUuid, normalizeLang } from "../_lib/validate";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;

  const id = req.query.id;
  if (!isValidUuid(id)) return res.status(400).json({ error: "A valid profile id is required." });

  if (req.method === "GET") {
    const profiles = await sql`
      SELECT id, name, language, settings, created_at
      FROM communicators WHERE id = ${id} AND owner_id = ${session.userId}`;
    const profile = profiles[0];
    if (!profile) return res.status(404).json({ error: "Profile not found." });

    if (req.query.export === "1") {
      const [customCards, boards, savedSentences, routines] = await Promise.all([
        sql`SELECT id, category, role, label_en, label_ur, spoken_en, spoken_ur, image_data, audio_data, created_at FROM custom_cards WHERE communicator_id = ${id} AND owner_id = ${session.userId} ORDER BY created_at`,
        sql`SELECT id, name, card_ids FROM boards WHERE communicator_id = ${id}`,
        sql`SELECT id, card_ids, created_at FROM saved_sentences WHERE communicator_id = ${id} ORDER BY created_at DESC`,
        sql`SELECT id, title, steps FROM routines WHERE communicator_id = ${id}`,
      ]);
      return res.status(200).json({
        app: "SAHAARA",
        exportedAt: new Date().toISOString(),
        profile,
        customCards,
        boards,
        savedSentences,
        routines,
      });
    }

    return res.status(200).json({ profile });
  }

  if (req.method === "PUT") {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const existing = await sql`SELECT id, name, language, settings FROM communicators WHERE id = ${id} AND owner_id = ${session.userId}`;
    if (!existing[0]) return res.status(404).json({ error: "Profile not found." });

    const nextName = body.name !== undefined ? String(body.name).trim() : existing[0].name;
    if (!nextName || nextName.length > 60) return res.status(400).json({ error: "Name must be 1–60 characters." });
    const nextLang = body.language !== undefined ? normalizeLang(body.language) : existing[0].language;
    const nextSettings =
      body.settings && typeof body.settings === "object" && !Array.isArray(body.settings) ? body.settings : existing[0].settings;

    const rows = await sql`
      UPDATE communicators
      SET name = ${nextName}, language = ${nextLang}, settings = ${JSON.stringify(nextSettings)}::jsonb
      WHERE id = ${id} AND owner_id = ${session.userId}
      RETURNING id, name, language, settings, created_at`;
    return res.status(200).json({ profile: rows[0] });
  }

  if (req.method === "DELETE") {
    const rows = await sql`DELETE FROM communicators WHERE id = ${id} AND owner_id = ${session.userId} RETURNING id`;
    if (!rows[0]) return res.status(404).json({ error: "Profile not found." });
    return res.status(200).json({ deleted: rows[0].id });
  }

  res.status(405).json({ error: "Method not allowed" });
}
