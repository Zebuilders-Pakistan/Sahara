import type { VercelRequest, VercelResponse } from "@vercel/node";
import { SignJWT, jwtVerify } from "jose";

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET ?? "");

export interface Session {
  userId: string;
  role: string;
}

export const signToken = (s: Session) =>
  new SignJWT({ role: s.role }).setProtectedHeader({ alg: "HS256" }).setSubject(s.userId).setExpirationTime("30d").sign(secret());

/** Returns the signed-in user or sends 401 and returns null. Use at the top of every private route. */
export async function requireUser(req: VercelRequest, res: VercelResponse): Promise<Session | null> {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  try {
    const { payload } = await jwtVerify(token, secret());
    return { userId: String(payload.sub), role: String(payload.role ?? "caregiver") };
  } catch {
    res.status(401).json({ error: "Please sign in." });
    return null;
  }
}

export function configured(res: VercelResponse): boolean {
  if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
    res.status(500).json({ error: "Server is not configured. Set DATABASE_URL and JWT_SECRET." });
    return false;
  }
  return true;
}
