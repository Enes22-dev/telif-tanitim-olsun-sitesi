const ADMIN_PATH = /^\/admin(?:\/|$)/i;

/** True if the string has a backslash, whitespace, or an ASCII control char. */
function hasUnsafeChars(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c <= 0x20 || c === 0x7f || c === 0x5c /* \ */) return true;
  }
  return false;
}

/**
 * Constrain a redirect target to a path on this site. Rejects absolute URLs,
 * scheme-relative (`//host`), backslash tricks (`/\host`, normalised to
 * `//host` by browsers and by the URL parser), whitespace/control characters,
 * and anything that resolves off-origin. Returns `fallback` otherwise.
 */
export function safeInternalPath(
  raw: string | null | undefined,
  fallback = "/",
  opts: { allowAdmin?: boolean } = {},
): string {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 512) {
    return fallback;
  }
  if (hasUnsafeChars(raw) || !raw.startsWith("/") || raw.startsWith("//")) {
    return fallback;
  }

  let resolved: URL;
  try {
    resolved = new URL(raw, "https://internal.invalid");
  } catch {
    return fallback;
  }
  // If the relative ref escaped the base origin, it was not an internal path.
  if (resolved.origin !== "https://internal.invalid") return fallback;

  if (!opts.allowAdmin && ADMIN_PATH.test(resolved.pathname)) return fallback;

  return resolved.pathname + resolved.search + resolved.hash;
}
