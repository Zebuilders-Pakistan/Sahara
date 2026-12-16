import bcrypt from "bcryptjs";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { configured, signToken } from "../_lib/auth";
import { sql } from "../_lib/db";
import { checkRateLimit, enforceRateLimit } from "../_lib/rateLimit";
import { isValidEmail, normalizeEmail, validatePassword } from "../_lib/validate";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!configured(res)) return;
  if (!enforceRateLimit(req, res, "login-ip", 15, 15 * 60 * 1000)) return;

  const body = (req.body ?? {}) as Record<string, unknown>;
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!isValidEmail(email) || validatePassword(password)) {
    return res.status(400).json({ error: "Please enter a valid email and password." });
  }

  const emailLimit = checkRateLimit(`login-email:${email}`, 8, 15 * 60 * 1000);
  if (!emailLimit.allowed) {
    res.setHeader("Retry-After", String(emailLimit.retryAfterSec));
    return res.status(429).json({ error: "Too many login attempts for this email. Please wait and try again." });
  }

  const rows = await sql`SELECT id, email, name, role, password_hash FROM users WHERE email = ${email}`;
  const row = rows[0];
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    return res.status(401).json({ error: "Email or password is wrong." });
  }
  const user = { id: row.id, email: row.email, name: row.name, role: row.role };
  res.status(200).json({ token: await signToken({ userId: user.id, role: user.role }), user });
}
