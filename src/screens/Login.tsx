import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Notice, PageHeader, Panel, TextField } from "@/components/ui";
import { useT } from "@/i18n";
import { api, setToken, type User } from "@/lib/api";

// OWNER: UI by @KhadijaMehmood05, API by @buildswithadnan. Working starter against /api/auth/*.
export function Login() {
  const t = useT();
  const nav = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api<{ token: string; user: User }>(`/auth/${mode}`, { method: "POST", body: JSON.stringify(form) });
      setToken(r.token);
      nav("/caregiver");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const title = mode === "login" ? t("login") : t("register");
  return (
    <div className="mx-auto max-w-md py-6">
      <PageHeader icon="🔑" title={title} subtitle={t("guestMode")} />
      <Panel as="form" onSubmit={submit} className="space-y-4">
        {mode === "register" && <TextField label={t("name")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />}
        <TextField label={t("email")} type="email" autoComplete="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <TextField
          label={t("password")}
          type="password"
          dir="ltr"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={8}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" size="lg" full disabled={busy}>
          {title}
        </Button>
        <Button variant="ghost" full onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? t("register") : t("login")}
        </Button>
      </Panel>
    </div>
  );
}
