import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, requireUser } from "../_lib/auth";
import { sql } from "../_lib/db";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!configured(res)) return;
  const session = await requireUser(req, res);
  if (!session) return;
  const rows = await sql`SELECT id, email, name, role FROM users WHERE id = ${session.userId}`;
  if (!rows[0]) return res.status(404).json({ error: "Account not found." });
  res.status(200).json({ user: rows[0] });
}
