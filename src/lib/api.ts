// Small client for the /api serverless functions (Neon database behind them).
import { storage } from "@/adapters";

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export const getToken = () => storage.get<string | null>("token", null);
export const setToken = (t: string | null) => (t ? storage.set("token", t) : storage.remove("token"));

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Request failed (${res.status})`);
  return data as T;
}
