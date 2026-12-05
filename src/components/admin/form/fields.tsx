"use client";

import { useId, useState, type ReactNode } from "react";
import { useFieldErrors } from "./context";

type BaseProps = {
  label: string;
  name: string;
  hint?: string;
  required?: boolean;
};

function FieldFrame({
  label,
  name,
  htmlFor,
  hint,
  required,
  children,
}: BaseProps & { htmlFor: string; children: ReactNode }) {
  const errors = useFieldErrors(name);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm text-muted">
        {label}
        {required && <span className="text-accent"> *</span>}
      </label>
      {children}
      {hint && !errors?.length && (
        <p className="text-xs text-muted/80">{hint}</p>
      )}
      {errors?.map((e) => (
        <p key={e} className="text-xs text-red-400">
          {e}
        </p>
      ))}
    </div>
  );
}

const inputCls =
  "w-full border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none transition-colors focus-visible:border-accent";

/**
 * The fields are controlled (own state seeded from `defaultValue`). React 19
 * resets uncontrolled inputs after a form action runs — including on a failed
 * validation — which would wipe what the user typed. Controlled state survives
 * that reset, so a validation error keeps every entry and only flags the bad
 * ones.
 */

export function TextField({
  type = "text",
  defaultValue,
  placeholder,
  maxLength,
  dir,
  ...base
}: BaseProps & {
  type?: string;
  defaultValue?: string | null;
  placeholder?: string;
  maxLength?: number;
  dir?: "ltr" | "rtl";
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const id = useId();
  return (
    <FieldFrame {...base} htmlFor={id}>
      <input
        id={id}
        name={base.name}
        type={type}
        dir={dir}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        required={base.required}
        className={inputCls}
      />
    </FieldFrame>
  );
}

export function TextArea({
  defaultValue,
  rows = 4,
  placeholder,
  maxLength,
  dir,
  ...base
}: BaseProps & {
  defaultValue?: string | null;
  rows?: number;
  placeholder?: string;
  maxLength?: number;
  dir?: "ltr" | "rtl";
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const id = useId();
  return (
    <FieldFrame {...base} htmlFor={id}>
      <textarea
        id={id}
        name={base.name}
        rows={rows}
        dir={dir}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        required={base.required}
        className={`${inputCls} min-h-24 max-w-full resize`}
      />
    </FieldFrame>
  );
}

export function SelectField({
  defaultValue,
  options,
  ...base
}: BaseProps & {
  defaultValue?: string | null;
  options: { value: string; label: string }[];
}) {
  const [value, setValue] = useState(defaultValue ?? options[0]?.value ?? "");
  const id = useId();
  return (
    <FieldFrame {...base} htmlFor={id}>
      <select
        id={id}
        name={base.name}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={inputCls}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
}

export function ToggleField({
  label,
  name,
  hint,
  defaultChecked,
}: {
  label: string;
  name: string;
  hint?: string;
  defaultChecked?: boolean;
}) {
  const [checked, setChecked] = useState(defaultChecked ?? false);
  return (
    <label className="flex items-start gap-3 py-1">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]"
      />
      <span className="flex flex-col">
        <span className="text-sm text-text">{label}</span>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}
