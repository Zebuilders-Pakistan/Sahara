import { useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { Button, type ButtonVariant } from "./Button";

const control = "w-full min-h-12 rounded-xl border-2 border-line bg-white p-3 text-lg focus:border-teal";

/** Text input with a visible label. */
export function TextField({ label, hint, className = "", ...rest }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-bold">{label}</span>
      <input className={control} {...rest} />
      {hint && <span className="mt-1 block text-sm opacity-70">{hint}</span>}
    </label>
  );
}

export interface Option<T extends string> {
  value: T;
  label: string;
}

/** Drop-down with a visible label. */
export function SelectField<T extends string>({
  label,
  options,
  value,
  onChange,
  className = "",
  ...rest
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "value" | "onChange">) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-bold">{label}</span>
      <select className={control} value={value} onChange={(e) => onChange(e.target.value as T)} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Slider with a visible label and the current value. */
export function RangeField({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format = (v) => `${v.toFixed(1)}×`,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between text-xl font-bold">
        {label}
        <span className="text-base opacity-70">{format(value)}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-12 w-full accent-teal" />
    </label>
  );
}

/** Large checkbox with a label. */
export function CheckboxField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 text-xl font-bold">
      <input type="checkbox" className="h-7 w-7 accent-teal" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** A row of toggle buttons where exactly one is chosen (e.g. English / Urdu). */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xl font-bold">{label}</legend>
      <div className="flex gap-3">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`min-h-12 flex-1 rounded-2xl border-2 px-4 py-3 text-xl font-bold ${
              value === o.value ? "border-teal bg-teal text-white" : "border-line bg-white"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Two-step destructive button: the first tap asks "Are you sure?", the second does it.
 * Avoids browser pop-ups (which do not work well with screen readers or inside the app).
 */
export function ConfirmButton({
  children,
  confirmText,
  yesText,
  cancelText,
  onConfirm,
  icon,
  variant = "secondary",
  size = "sm",
}: {
  children: ReactNode;
  confirmText: string;
  yesText: string;
  cancelText: string;
  onConfirm: () => void;
  icon?: ReactNode;
  variant?: ButtonVariant;
  size?: "sm" | "md";
}) {
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <Button variant={variant} size={size} icon={icon} onClick={() => setAsking(true)}>
        {children}
      </Button>
    );
  return (
    <span role="group" className="inline-flex flex-wrap items-center gap-2">
      <span className="font-bold" role="status">
        {confirmText}
      </span>
      <Button
        variant="danger"
        size={size}
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        {yesText}
      </Button>
      <Button variant="secondary" size={size} onClick={() => setAsking(false)}>
        {cancelText}
      </Button>
    </span>
  );
}
