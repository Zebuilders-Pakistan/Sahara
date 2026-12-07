import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";

export type ButtonVariant = "primary" | "speak" | "danger" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

// Every size keeps a 48px minimum touch target (rule 4 in the README).
const base =
  "inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-2xl font-bold transition active:scale-95 disabled:pointer-events-none disabled:opacity-40";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-teal text-white hover:bg-teal-dark",
  speak: "bg-amber text-ink",
  danger: "bg-coral text-white",
  secondary: "border-2 border-ink/30 bg-white text-ink hover:border-teal",
  ghost: "text-teal underline-offset-4 hover:underline",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-2 text-base",
  md: "px-5 py-3 text-lg",
  lg: "px-8 py-5 text-2xl",
};

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Emoji or symbol shown before the text. Hidden from screen readers. */
  icon?: ReactNode;
  /** Stretch to the full width of the parent. */
  full?: boolean;
}

export function buttonClass({ variant = "primary", size = "md", full = false }: StyleProps = {}, extra = "") {
  return [base, variants[variant], sizes[size], full ? "w-full" : "", extra].filter(Boolean).join(" ");
}

function Content({ icon, children }: { icon?: ReactNode; children?: ReactNode }) {
  return (
    <>
      {icon !== undefined && <span aria-hidden>{icon}</span>}
      {children}
    </>
  );
}

export type ButtonProps = StyleProps & ButtonHTMLAttributes<HTMLButtonElement>;

/** The standard button. Always give it visible text, or an aria-label when it only shows an icon. */
export function Button({ variant, size, icon, full, className, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass({ variant, size, full }, className)} {...rest}>
      <Content icon={icon}>{children}</Content>
    </button>
  );
}

export type LinkButtonProps = StyleProps & LinkProps;

/** A router link that looks like a Button. */
export function LinkButton({ variant, size, icon, full, className, children, ...rest }: LinkButtonProps) {
  return (
    <Link className={buttonClass({ variant, size, full }, className)} {...rest}>
      <Content icon={icon}>{children}</Content>
    </Link>
  );
}
