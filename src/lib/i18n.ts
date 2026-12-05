/**
 * Three-language content model. Turkish is the base: it lives in each row's
 * normal columns. English and Arabic overrides live in a per-row `i18n` JSON
 * column shaped as `{ en: { field: value, … }, ar: { … } }`. Missing or empty
 * translations fall back to Turkish.
 *
 * The active locale is a cookie (`cl_locale`) — URLs never change. See
 * `i18n.server.ts` for reading it and `LocaleSwitcher` for setting it.
 */

export const LOCALES = ["tr", "en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export type AltLocale = Exclude<Locale, "tr">;
export const ALT_LOCALES: readonly AltLocale[] = ["en", "ar"];

export const DEFAULT_LOCALE: Locale = "tr";
export const LOCALE_COOKIE = "cl_locale";

export const LOCALE_META: Record<
  Locale,
  { code: string; name: string; dir: "ltr" | "rtl" }
> = {
  tr: { code: "TR", name: "Türkçe", dir: "ltr" },
  en: { code: "ENG", name: "English", dir: "ltr" },
  ar: { code: "AR", name: "العربية", dir: "rtl" },
};

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/** The `i18n` column shape. */
export type I18nBag = Partial<
  Record<AltLocale, Record<string, string | null | undefined>>
>;

/**
 * Overlay a row's stored translations for `locale` onto its base fields. Only
 * non-empty string overrides for keys that already exist on the row are applied,
 * so the result is always a complete row with Turkish as the fallback.
 */
export function localize<T extends object>(row: T, locale: Locale): T {
  if (locale === DEFAULT_LOCALE) return row;
  const bag = (row as { i18n?: unknown }).i18n as I18nBag | null | undefined;
  const tr = bag?.[locale as AltLocale];
  if (!tr) return row;
  const out = { ...row } as Record<string, unknown>;
  for (const [k, v] of Object.entries(tr)) {
    if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
    if (
      typeof v === "string" &&
      v.trim() !== "" &&
      Object.prototype.hasOwnProperty.call(out, k)
    ) {
      out[k] = v;
    }
  }
  return out as T;
}

export function localizeAll<T extends object>(rows: T[], locale: Locale): T[] {
  return locale === DEFAULT_LOCALE ? rows : rows.map((r) => localize(r, locale));
}
