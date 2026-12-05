"use client";

import { useState } from "react";
import { TextArea, TextField } from "./fields";
import type { I18nBag } from "@/lib/i18n";

type Common = {
  label: string;
  /** The base field name; also the key inside `i18n.en.*` / `i18n.ar.*`. */
  name: string;
  hint?: string;
  required?: boolean;
  i18n?: I18nBag | null;
};

const ALT = [
  { loc: "en" as const, tag: "EN", dir: "ltr" as const },
  { loc: "ar" as const, tag: "AR", dir: "rtl" as const },
];

function Translations({
  name,
  label,
  i18n,
  as,
  rows,
  maxLength,
}: {
  name: string;
  label: string;
  i18n?: I18nBag | null;
  as: "input" | "textarea";
  rows?: number;
  maxLength?: number;
}) {
  const [open, setOpen] = useState(false);
  const hasAny = ALT.some((a) => (i18n?.[a.loc]?.[name] ?? "").trim() !== "");

  return (
    <div className="mt-1.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-[0.68rem] uppercase tracking-[0.12em] text-muted transition-colors hover:text-text"
      >
        {open ? "▾" : "▸"} Çeviriler (EN / AR){!open && hasAny ? " ●" : ""}
      </button>
      {open && (
        <div className="mt-2 flex flex-col gap-3 border-l-2 border-border/70 pl-3">
          {ALT.map((a) =>
            as === "textarea" ? (
              <TextArea
                key={a.loc}
                label={`${label} · ${a.tag}`}
                name={`i18n.${a.loc}.${name}`}
                defaultValue={i18n?.[a.loc]?.[name] ?? ""}
                dir={a.dir}
                rows={rows}
                maxLength={maxLength}
              />
            ) : (
              <TextField
                key={a.loc}
                label={`${label} · ${a.tag}`}
                name={`i18n.${a.loc}.${name}`}
                defaultValue={i18n?.[a.loc]?.[name] ?? ""}
                dir={a.dir}
                maxLength={maxLength}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
}

/** A text input plus a collapsible EN / AR translation pair for the same field. */
export function TranslatableField({
  defaultValue,
  placeholder,
  maxLength,
  i18n,
  ...base
}: Common & {
  defaultValue?: string | null;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <div>
      <TextField
        {...base}
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={maxLength}
      />
      <Translations
        name={base.name}
        label={base.label}
        i18n={i18n}
        as="input"
        maxLength={maxLength}
      />
    </div>
  );
}

/** A textarea plus a collapsible EN / AR translation pair for the same field. */
export function TranslatableTextArea({
  defaultValue,
  rows = 4,
  placeholder,
  maxLength,
  i18n,
  ...base
}: Common & {
  defaultValue?: string | null;
  rows?: number;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <div>
      <TextArea
        {...base}
        defaultValue={defaultValue}
        rows={rows}
        placeholder={placeholder}
        maxLength={maxLength}
      />
      <Translations
        name={base.name}
        label={base.label}
        i18n={i18n}
        as="textarea"
        rows={rows}
        maxLength={maxLength}
      />
    </div>
  );
}
