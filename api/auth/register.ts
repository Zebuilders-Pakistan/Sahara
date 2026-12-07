import bcrypt from "bcryptjs";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, signToken } from "../_lib/auth";
import { sql } from "../_lib/db";

// OWNER: @buildswithadnan (backend)
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!configured(res)) return;

  const { email, password, name } = (req.body ?? {}) as Record<string, string>;
  if (!email || !name || !password || password.length < 8) {
    return res.status(400).json({ error: "Name, email and a password of at least 8 characters are required." });
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    const rows = await sql`
      INSERT INTO users (email, password_hash, name)
      VALUES (${email.toLowerCase().trim()}, ${hash}, ${name.trim()})
      RETURNING id, email, name, role`;
    const user = rows[0];
    res.status(201).json({ token: await signToken({ userId: user.id, role: user.role }), user });
  } catch {
    res.status(409).json({ error: "An account with this email already exists." });
  }
}
