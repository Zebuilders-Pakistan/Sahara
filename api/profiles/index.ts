import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";

// OWNER: @buildswithadnan (backend). Example of a private route: copy this pattern.
// TODO: PUT/DELETE a profile, export + delete all data for a profile.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;

  if (req.method === "GET") {
    // Always filter by owner_id: this is our "row security".
    const rows = await sql`SELECT id, name, language, settings FROM communicators WHERE owner_id = ${session.userId} ORDER BY created_at`;
    return res.status(200).json({ profiles: rows });
  }

  if (req.method === "POST") {
    const { name, language } = (req.body ?? {}) as Record<string, string>;
    if (!name) return res.status(400).json({ error: "A name is required." });
    const lang = language === "ur" ? "ur" : "en";
    const rows = await sql`
      INSERT INTO communicators (owner_id, name, language) VALUES (${session.userId}, ${name.trim()}, ${lang})
      RETURNING id, name, language, settings`;
    return res.status(201).json({ profile: rows[0] });
  }

  res.status(405).json({ error: "Method not allowed" });
}
