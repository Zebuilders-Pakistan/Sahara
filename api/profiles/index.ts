import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";
import { isValidUuid, normalizeLang, validateName } from "../_lib/validate";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;

  if (req.method === "GET") {
    const rows = await sql`
      SELECT c.id, c.name, c.language, c.settings, c.created_at,
             (c.owner_id = ${session.userId}) AS is_owner, m.role AS care_role
      FROM communicators c
      LEFT JOIN care_circle_members m ON m.communicator_id = c.id AND m.user_id = ${session.userId}
      WHERE c.owner_id = ${session.userId} OR m.user_id = ${session.userId}
      ORDER BY c.created_at`;
    return res.status(200).json({ profiles: rows });
  }

  if (req.method === "POST") {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const nameErr = validateName(body.name, 60);
    if (nameErr) return res.status(400).json({ error: nameErr });
    const lang = normalizeLang(body.language);
    const settings = body.settings && typeof body.settings === "object" && !Array.isArray(body.settings) ? body.settings : {};
    const rows = await sql`
      INSERT INTO communicators (owner_id, name, language, settings)
      VALUES (${session.userId}, ${(body.name as string).trim()}, ${lang}, ${JSON.stringify(settings)}::jsonb)
      RETURNING id, name, language, settings, created_at`;
    return res.status(201).json({ profile: rows[0] });
  }

  if (req.method === "PUT") {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const id = req.query.id ?? body.id;
    if (!isValidUuid(id)) return res.status(400).json({ error: "A valid profile id is required." });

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
    if (req.query.all === "1") {
      // Cascades to boards, saved_sentences, routines, usage_events, and profile-linked custom_cards.
      await sql`DELETE FROM care_circle_members WHERE user_id = ${session.userId}`;
      await sql`DELETE FROM custom_cards WHERE owner_id = ${session.userId}`;
      await sql`DELETE FROM communicators WHERE owner_id = ${session.userId}`;
      return res.status(200).json({ deleted: "all" });
    }
    const id = req.query.id ?? (req.body as Record<string, unknown> | undefined)?.id;
    if (!isValidUuid(id)) return res.status(400).json({ error: "A valid profile id is required." });
    const rows = await sql`DELETE FROM communicators WHERE id = ${id} AND owner_id = ${session.userId} RETURNING id`;
    if (!rows[0]) return res.status(404).json({ error: "Profile not found." });
    return res.status(200).json({ deleted: rows[0].id });
  }

  res.status(405).json({ error: "Method not allowed" });
}
