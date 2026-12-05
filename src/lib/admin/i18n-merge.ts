import "server-only";

type Bag = Record<string, Record<string, string>>;

/**
 * Merge a form's translation payload into a row's existing `i18n`, replacing
 * only the fields this form owns — so a Hero sub-form (intro / menu / reserve)
 * doesn't wipe the others' translations. Pass `ownedFields = null` to replace
 * wholesale (single-form models).
 *
 * Always returns an object (possibly `{}`); the `i18n` JSON column stores that
 * directly and `localize()` treats an empty bag as "no translations".
 */
export function mergeI18n(
  existing: unknown,
  incoming: Bag,
  ownedFields: string[] | null,
): Bag {
  const base: Bag =
    existing && typeof existing === "object" && !Array.isArray(existing)
      ? (existing as Bag)
      : {};

  const out: Bag = {};
  for (const locale of ["en", "ar"] as const) {
    const kept: Record<string, string> = {};
    if (ownedFields) {
      const owned = new Set(ownedFields);
      for (const [k, v] of Object.entries(base[locale] ?? {})) {
        if (!owned.has(k)) kept[k] = v;
      }
    }
    const merged = { ...kept, ...(incoming[locale] ?? {}) };
    if (Object.keys(merged).length > 0) out[locale] = merged;
  }
  return out;
}
