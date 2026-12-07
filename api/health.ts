import type { VercelRequest, VercelResponse } from "@vercel/node";
import { sql } from "./_lib/db";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    await sql`SELECT 1`;
    res.status(200).json({ ok: true, database: "connected" });
  } catch {
    res.status(200).json({ ok: true, database: "not connected" });
  }
}
