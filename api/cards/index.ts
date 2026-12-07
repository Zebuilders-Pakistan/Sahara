import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";

// OWNER: @buildswithadnan (backend) with @KhadijaMehmood05 (needs it for My cards).
// Photos arrive already compressed (~512px JPEG data URL) from the photo adapter.
// TODO: PUT / DELETE, size limit checks, per-profile filtering.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;

  if (req.method === "GET") {
    const rows = await sql`
      SELECT id, communicator_id, category, role, label_en, label_ur, spoken_en, spoken_ur, image_data
      FROM custom_cards WHERE owner_id = ${session.userId} ORDER BY created_at`;
    return res.status(200).json({ cards: rows });
  }

  if (req.method === "POST") {
    const b = (req.body ?? {}) as Record<string, string>;
    if (!b.label_en) return res.status(400).json({ error: "An English word is required." });
    if (b.image_data && b.image_data.length > 200_000) return res.status(413).json({ error: "Photo is too large." });
    const rows = await sql`
      INSERT INTO custom_cards (owner_id, communicator_id, category, role, label_en, label_ur, spoken_en, spoken_ur, image_data)
      VALUES (${session.userId}, ${b.communicator_id ?? null}, ${b.category ?? "core"}, ${b.role ?? "object"},
              ${b.label_en}, ${b.label_ur ?? ""}, ${b.spoken_en ?? null}, ${b.spoken_ur ?? null}, ${b.image_data ?? null})
      RETURNING id, label_en, label_ur`;
    return res.status(201).json({ card: rows[0] });
  }

  res.status(405).json({ error: "Method not allowed" });
}
