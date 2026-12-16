import { create } from "zustand";
import { storage } from "@/adapters";
import { setToken } from "@/lib/api";
import { newId } from "@/logic/list";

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

interface AuthStore {
  user: AuthUser | null;
  signInDemo: (preset?: "caregiver" | "therapist") => AuthUser;
  signIn: (email: string, password: string) => AuthUser;
  register: (input: { name: string; email: string; password: string; role?: UserRole }) => AuthUser;
  signOut: () => void;
}

export const useAuth = create<AuthStore>((set) => {
  const persistUser = (u: AuthUser | null) => {
    if (u) {
      storage.set(USER_KEY, u);
      setToken(`demo-token-${u.id}`);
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

    signIn: (rawEmail, rawPassword) => {
      const email = rawEmail.trim().toLowerCase();
      const password = rawPassword.trim();
      if (!email || !email.includes("@")) throw new Error("Please enter a valid email address.");
      if (password.length < 4) throw new Error("Password must be at least 4 characters.");

      const existing = loadAccounts().find((a) => a.email.toLowerCase() === email);
      if (existing) {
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

      // Dummy sign-in accepts any valid email + password so testing works with zero setup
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
    },

    register: ({ name, email: rawEmail, password, role = "caregiver" }) => {
      const cleanName = name.trim();
      const email = rawEmail.trim().toLowerCase();
      if (!cleanName) throw new Error("Please enter your name.");
      if (!email || !email.includes("@")) throw new Error("Please enter a valid email address.");
      if (password.length < 6) throw new Error("Password must be at least 6 characters.");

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
    },

    signOut: () => persistUser(null),
  };
});
