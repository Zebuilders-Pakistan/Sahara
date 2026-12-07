import { useId, type ReactNode } from "react";
import { Link } from "react-router-dom";

/** Title block at the top of every screen. */
export function PageHeader({
  title,
  icon,
  subtitle,
  actions,
  tone = "default",
}: {
  title: string;
  icon?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  tone?: "default" | "danger";
}) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className={`text-3xl font-bold leading-tight ${tone === "danger" ? "text-coral" : ""}`}>
          {icon !== undefined && (
            <span aria-hidden className="me-2">
              {icon}
            </span>
          )}
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-lg opacity-80">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

/** A labelled block of content. The heading is linked for screen readers. */
export function Section({ title, actions, children, className = "" }: { title: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id={id} className="text-2xl font-bold">
          {title}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

/** White rounded surface used for forms, lists and grouped content. Use as="form" with onSubmit for forms. */
export function Panel({
  children,
  className = "",
  as: Tag = "div",
  onSubmit,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "form";
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
}) {
  const cls = `rounded-2xl border-2 border-line bg-white p-4 ${className}`;
  if (Tag === "form")
    return (
      <form className={cls} onSubmit={onSubmit}>
        {children}
      </form>
    );
  return <Tag className={cls}>{children}</Tag>;
}

/** Big navigation tile: icon, title and a short description. */
export function Tile({ to, icon, title, description }: { to: string; icon: ReactNode; title: string; description?: string }) {
  return (
    <Link
      to={to}
      className="flex min-h-12 items-start gap-3 rounded-2xl border-2 border-line bg-white p-4 transition hover:border-teal active:scale-[0.98]"
    >
      <span aria-hidden className="text-4xl leading-none">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-lg font-bold">{title}</span>
        {description && <span className="mt-0.5 block text-base opacity-75">{description}</span>}
      </span>
    </Link>
  );
}

/** Friendly message for an empty list, with an optional action. */
export function EmptyState({ icon, message, action }: { icon: ReactNode; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-white/60 p-8 text-center">
      <span aria-hidden className="text-5xl">
        {icon}
      </span>
      <p className="max-w-md text-lg">{message}</p>
      {action}
    </div>
  );
}

const noticeTones = {
  info: "bg-c-core",
  warning: "bg-c-people",
  error: "bg-coral text-white",
  success: "bg-c-action",
} as const;

/** Inline status message. Errors are announced immediately, others politely. */
export function Notice({ tone = "info", children }: { tone?: keyof typeof noticeTones; children: ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-xl p-3 text-base font-bold ${noticeTones[tone]}`}>
      {children}
    </p>
  );
}

/** Small rounded label, e.g. "Active". */
export function Badge({ children, tone = "teal" }: { children: ReactNode; tone?: "teal" | "amber" | "muted" }) {
  const c = tone === "teal" ? "bg-teal text-white" : tone === "amber" ? "bg-amber text-ink" : "bg-c-core text-ink";
  return <span className={`inline-block rounded-full px-3 py-0.5 text-sm font-bold ${c}`}>{children}</span>;
}
