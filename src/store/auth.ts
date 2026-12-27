import { create } from "zustand";
import { storage } from "@/adapters";
import { api, setToken } from "@/lib/api";
import { newId } from "@/logic/list";
import { useCareCircle } from "@/store/careCircle";
import { useProfiles } from "@/store/profiles";

const USER_KEY = "authUser";
const ACCOUNTS_KEY = "dummyAccounts";

export type UserRole = "caregiver" | "therapist" | "family";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isDemo?: boolean;
}

interface StoredAccount extends AuthUser {
  password: string;
}

const presetAccounts: StoredAccount[] = [
  {
    id: "demo-caregiver",
    name: "Amina Tariq",
    email: "caregiver@sahaara.org",
    role: "caregiver",
    password: "demo1234",
    isDemo: true,
  },
  {
    id: "demo-therapist",
    name: "Dr. Bilal Ahmed",
    email: "therapist@sahaara.org",
    role: "therapist",
    password: "demo1234",
    isDemo: true,
  },
];

function loadAccounts(): StoredAccount[] {
  const custom = storage.get<StoredAccount[]>(ACCOUNTS_KEY, []);
  const map = new Map<string, StoredAccount>();
  for (const a of [...presetAccounts, ...custom]) map.set(a.email.toLowerCase(), a);
  return [...map.values()];
}

function isBackendUnavailable(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : "";
  return (
    msg.includes("Request failed (404)") ||
    msg.includes("Request failed (500)") ||
    msg.includes("Server is not configured") ||
    msg.includes("Failed to fetch") ||
    msg.includes("NetworkError")
  );
}

interface AuthStore {
  user: AuthUser | null;
  signInDemo: (preset?: "caregiver" | "therapist") => AuthUser;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  register: (input: { name: string; email: string; password: string; role?: UserRole }) => Promise<AuthUser>;
  signOut: () => void;
}

export const useAuth = create<AuthStore>((set) => {
  const persistUser = (u: AuthUser | null, token?: string) => {
    const previous = storage.get<AuthUser | null>(USER_KEY, null);
    if (previous && !previous.isDemo && (!u || previous.id !== u.id)) {
      useProfiles.getState().clearRemote();
      useCareCircle.getState().clearRemote();
    }
    if (u) {
      storage.set(USER_KEY, u);
      setToken(token ?? (u.isDemo ? `demo-token-${u.id}` : null));
    } else {
      storage.remove(USER_KEY);
      setToken(null);
    }
    set({ user: u });
  };

  return {
    user: storage.get<AuthUser | null>(USER_KEY, null),

    signInDemo: (preset = "caregiver") => {
      const found = preset === "therapist" ? presetAccounts[1] : presetAccounts[0];
      const user: AuthUser = { id: found.id, name: found.name, email: found.email, role: found.role, isDemo: true };
      persistUser(user);
      return user;
    },

    signIn: async (rawEmail, rawPassword) => {
      const email = rawEmail.trim().toLowerCase();
      const password = rawPassword;
      if (!email || !email.includes("@")) throw new Error("Please enter a valid email address.");
      if (password.length < 4) throw new Error("Password must be at least 4 characters.");

      const existing = loadAccounts().find((a) => a.email.toLowerCase() === email);
      if (existing) {
        if (existing.password !== password) throw new Error("Email or password is wrong.");
        const user: AuthUser = {
          id: existing.id,
          name: existing.name,
          email: existing.email,
          role: existing.role,
          isDemo: true,
        };
        persistUser(user);
        return user;
      }

      try {
        const response = await api<{ token: string; user: Omit<AuthUser, "isDemo"> }>("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        const user: AuthUser = { ...response.user, isDemo: false };
        persistUser(user, response.token);
        return user;
      } catch (err) {
        if (!isBackendUnavailable(err)) throw err;
        // Local offline dummy fallback when running Vite without Neon database
        const derivedName = email
          .split("@")[0]
          .replace(/[._-]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        const user: AuthUser = {
          id: newId("user"),
          name: derivedName || "SAHAARA User",
          email,
          role: "caregiver",
          isDemo: true,
        };
        persistUser(user);
        return user;
      }
    },

    register: async ({ name, email: rawEmail, password, role = "caregiver" }) => {
      const cleanName = name.trim();
      const email = rawEmail.trim().toLowerCase();
      if (!cleanName) throw new Error("Please enter your name.");
      if (!email || !email.includes("@")) throw new Error("Please enter a valid email address.");
      if (password.length < 8) throw new Error("Password must be at least 8 characters.");

      try {
        const response = await api<{ token: string; user: Omit<AuthUser, "isDemo"> }>("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name: cleanName, email, password, role }),
        });
        const user: AuthUser = { ...response.user, isDemo: false };
        persistUser(user, response.token);
        return user;
      } catch (err) {
        if (!isBackendUnavailable(err)) throw err;
        // Local offline dummy account registration when running Vite without Neon database
        const custom = storage.get<StoredAccount[]>(ACCOUNTS_KEY, []);
        const account: StoredAccount = {
          id: newId("user"),
          name: cleanName,
          email,
          role,
          password,
          isDemo: true,
        };
        storage.set(
          ACCOUNTS_KEY,
          [...custom.filter((a) => a.email.toLowerCase() !== email), account],
        );
        const user: AuthUser = { id: account.id, name: account.name, email: account.email, role: account.role, isDemo: true };
        persistUser(user);
        return user;
      }
    },

    signOut: () => persistUser(null),
  };
});
