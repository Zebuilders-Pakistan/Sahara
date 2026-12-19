import bcrypt from "bcryptjs";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, signToken } from "../_lib/auth";
import { sql } from "../_lib/db";
import { enforceRateLimit } from "../_lib/rateLimit";
import { isValidEmail, normalizeEmail, validateName, validatePassword } from "../_lib/validate";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!configured(res)) return;
  if (!enforceRateLimit(req, res, "register-ip", 8, 15 * 60 * 1000)) return;

  const body = (req.body ?? {}) as Record<string, unknown>;
  const email = normalizeEmail(body.email);
  const role = body.role === "therapist" || body.role === "family" ? body.role : "caregiver";
  const nameErr = validateName(body.name);
  const passErr = validatePassword(body.password);

  if (!isValidEmail(email) || nameErr || passErr) {
    return res.status(400).json({ error: nameErr ?? passErr ?? "Please enter a valid email address." });
  }

  const hash = await bcrypt.hash(body.password as string, 10);
  try {
    const rows = await sql`
      INSERT INTO users (email, password_hash, name, role)
      VALUES (${email}, ${hash}, ${(body.name as string).trim()}, ${role})
      RETURNING id, email, name, role`;
    const user = rows[0];
    res.status(201).json({ token: await signToken({ userId: user.id, role: user.role }), user });
  } catch {
    res.status(409).json({ error: "An account with this email already exists." });
  }
}
