import bcrypt from "bcryptjs";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, signToken } from "../_lib/auth";
import { sql } from "../_lib/db";

// OWNER: @buildswithadnan (backend). TODO: rate limiting.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!configured(res)) return;

  const { email, password } = (req.body ?? {}) as Record<string, string>;
  const rows = await sql`SELECT id, email, name, role, password_hash FROM users WHERE email = ${(email ?? "").toLowerCase().trim()}`;
  const row = rows[0];
  if (!row || !(await bcrypt.compare(password ?? "", row.password_hash))) {
    return res.status(401).json({ error: "Email or password is wrong." });
  }
  const user = { id: row.id, email: row.email, name: row.name, role: row.role };
  res.status(200).json({ token: await signToken({ userId: user.id, role: user.role }), user });
}
