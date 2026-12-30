// Form controls built on the reference classes in design/components.css.
// Add your own controls here; they all follow the same token-only styling.

import { type ReactNode, useEffect, useId, useState } from "react";
import { Icon, type IconName } from "../design/icons";
import { openMenuAt } from "./MenuHost";

/** Thin determinate progress bar. State: active | paused | queued | completed | error | indeterminate. */
export function Progress({ value, state = "active", label }: { value: number; state?: "active" | "paused" | "queued" | "completed" | "error" | "indeterminate"; label: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div
      className="progress"
      data-state={state}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      style={{ ["--value" as string]: v }}
    >
      <div className="progress__fill" />
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      className="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    />
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
  children,
  indeterminate,
}: {
  checked: boolean;
  onChange: (v: boolean, shift: boolean) => void;
  label?: string;
  children?: ReactNode;
  indeterminate?: boolean;
}) {
  const box = (
    <button
      type="button"
      role="checkbox"
      className="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={children ? undefined : label}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked, e.shiftKey);
      }}
    >
      {indeterminate ? <Icon name="minus" size={12} strokeWidth={2.5} /> : checked ? <Icon name="check" size={12} strokeWidth={2.5} /> : null}
    </button>
  );
  if (!children) return box;
  return (
    <label
      className="check"
      onClick={(e) => {
        e.preventDefault();
        onChange(!checked, e.shiftKey);
      }}
    >
      {box}
      <span>{children}</span>
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  size,
  label,
  disabled,
}: {
  value: T;
  options: { value: T; label: ReactNode; count?: number }[];
  onChange: (v: T) => void;
  size?: "sm";
  label: string;
  disabled?: boolean;
}) {
  return (
    <div className={`segmented${size ? " segmented--sm" : ""}`} role="tablist" aria-label={label} aria-disabled={disabled || undefined}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          className="segmented__item"
          aria-selected={o.value === value}
          disabled={disabled}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {o.count !== undefined && <span className="segmented__count">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export interface SelectOption<T> {
  value: T;
  label: string;
  icon?: IconName;
  hint?: string;
}

/** Custom select: opens the same glass menu as every other dropdown. */
export function Select<T extends string | number>({
  value,
  options,
  onChange,
  icon,
  label,
  className,
  width,
}: {
  value: T;
  options: SelectOption<T>[];
  onChange: (v: T) => void;
  icon?: IconName;
  label: string;
  className?: string;
  width?: number;
}) {
  const cur = options.find((o) => o.value === value);
  const open = (el: HTMLElement) =>
    openMenuAt(
      el,
      options.map((o) => ({ label: o.hint ? `${o.label} — ${o.hint}` : o.label, checked: o.value === value, onSelect: () => onChange(o.value) })),
    );
  return (
    <button
      type="button"
      className={`input select ${className ?? ""}`}
      style={width ? { width } : undefined}
      aria-label={label}
      aria-haspopup="menu"
      onClick={(e) => open(e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          open(e.currentTarget);
        }
      }}
    >
      {(cur?.icon ?? icon) && <Icon name={(cur?.icon ?? icon)!} size={15} />}
      <span className="input__value">{cur?.label ?? String(value)}</span>
      <Icon name="chevrons-up-down" size={14} />
    </button>
  );
}

export function TextField({
  value,
  onChange,
  onCommit,
  placeholder,
  icon,
  mono,
  type = "text",
  label,
  invalid,
  autoFocus,
  onEnter,
  trailing,
}: {
  value: string;
  onChange?: (v: string) => void;
  /** Called on blur / Enter — use for values that save on commit. */
  onCommit?: (v: string) => void;
  placeholder?: string;
  icon?: IconName;
  mono?: boolean;
  type?: "text" | "password" | "url" | "number" | "search";
  label: string;
  invalid?: boolean;
  autoFocus?: boolean;
  onEnter?: () => void;
  trailing?: ReactNode;
}) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <label className={`input${invalid ? " input--invalid" : ""}`}>
      {icon && <Icon name={icon} size={15} />}
      <input
        type={type}
        value={local}
        aria-label={label}
        placeholder={placeholder}
        className={mono ? "t-mono" : undefined}
        autoFocus={autoFocus}
        spellCheck={false}
        onChange={(e) => {
          setLocal(e.target.value);
          onChange?.(e.target.value);
        }}
        onBlur={() => onCommit && local !== value && onCommit(local)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onCommit?.(local);
            onEnter?.();
          }
        }}
      />
      {trailing}
    </label>
  );
}

export function Stepper({ value, onChange, min = 1, max = 99, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label: string }) {
  return (
    <span className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        <Icon name="minus" size={13} strokeWidth={2} />
      </button>
      <b aria-live="polite">{value}</b>
      <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        <Icon name="plus" size={13} strokeWidth={2} />
      </button>
    </span>
  );
}

/** Label + hint + control in a settings-style row. */
export function Row({ title, hint, children, align }: { title: ReactNode; hint?: ReactNode; children?: ReactNode; align?: "start" }) {
  const id = useId();
  return (
    <div className={`srow${align ? " srow--start" : ""}`} aria-labelledby={id}>
      <div className="srow__txt">
        <div className="srow__t1" id={id}>
          {title}
        </div>
        {hint && <div className="srow__t2">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

/** Field with its label above (forms and dialogs). */
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}

export function TextArea({ value, onChange, label, placeholder, rows = 2 }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string; rows?: number }) {
  return <textarea className="textarea" aria-label={label} rows={rows} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />;
}
