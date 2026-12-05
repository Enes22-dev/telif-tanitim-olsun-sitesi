import { z } from "zod";

/**
 * The "clickable URL contract" from the spec. Every CTA resolves to one of
 * these shapes, and each shape is validated before it can be stored or rendered.
 */
export type ResolvedCtaType = "INTERNAL" | "EXTERNAL" | "PHONE" | "SCROLL";

/** Internal routes a CTA is allowed to point at. There is intentionally no /menu. */
export const ALLOWED_INTERNAL_ROUTES = [
  "/",
  "/hakkimizda",
  "/rezervasyon",
  "/kvkk",
  "/kgkk",
  "/aydinlatma-metni",
  "/gizlilik-politikasi",
  "/cerez-politikasi",
] as const;

export type AllowedInternalRoute = (typeof ALLOWED_INTERNAL_ROUTES)[number];

const UNSAFE_SCHEME = /^(javascript|data|vbscript|file):/i;

export function isAllowedInternalRoute(href: string): href is AllowedInternalRoute {
  return (ALLOWED_INTERNAL_ROUTES as readonly string[]).includes(href);
}

/** Accept only absolute https URLs pointing at a real registrable domain. */
export function isSafeExternalUrl(value: string): boolean {
  if (UNSAFE_SCHEME.test(value.trim())) return false;
  try {
    const u = new URL(value);
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    // No bare IPs, no single-label hosts — require a dotted name with a
    // letter-only TLD of at least two characters.
    return /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(host);
  } catch {
    return false;
  }
}

/**
 * Coerce a user-typed URL into a usable absolute one: add `https://` when the
 * scheme is missing. Unsafe schemes and clearly broken input are left as-is so
 * validation can reject them.
 */
export function normalizeExternalUrl(value: string): string {
  const v = value.trim();
  if (!v || UNSAFE_SCHEME.test(v)) return v;
  if (/^https?:\/\//i.test(v)) return v;
  if (/^\/\//.test(v)) return `https:${v}`;
  return `https://${v.replace(/^\/+/, "")}`;
}

/** Build a tel: href from an international-format number. */
export function toTelHref(internationalNumber: string): string {
  const cleaned = internationalNumber.replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}

/**
 * Normalise a Turkish phone number typed any common way into E.164
 * (`+90XXXXXXXXXX`): with/without a leading 0, with 90, with +90, spaced, etc.
 * Non-Turkish `+…` numbers pass through cleaned. Unrecognisable input is
 * returned digits-only for validation to reject.
 */
export function normalizeInternationalNumber(value: string): string {
  let s = value.replace(/[^\d+]/g, "");
  if (s.startsWith("00")) s = `+${s.slice(2)}`;
  if (s.startsWith("+")) return s;
  if (s.startsWith("90") && s.length === 12) return `+${s}`;
  if (s.startsWith("0") && s.length === 11) return `+90${s.slice(1)}`;
  if (s.length === 10 && s.startsWith("5")) return `+90${s}`;
  return s;
}

export function isValidInternationalNumber(value: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(value.replace(/[^\d+]/g, ""));
}

/** Zod schema for a CTA payload coming from the admin panel. */
export const ctaInputSchema = z
  .object({
    label: z.string().trim().min(1).max(60),
    type: z.enum(["INTERNAL", "EXTERNAL", "PHONE", "SCROLL"]),
    href: z.string().trim().min(1).max(500),
    target: z.enum(["SELF", "BLANK"]).default("SELF"),
    isEnabled: z.boolean().default(true),
  })
  .superRefine((val, ctx) => {
    if (val.type === "INTERNAL" && !isAllowedInternalRoute(val.href)) {
      ctx.addIssue({
        code: "custom",
        path: ["href"],
        message: "Internal CTA must point to an allowed site route.",
      });
    }
    if (val.type === "EXTERNAL" && !isSafeExternalUrl(val.href)) {
      ctx.addIssue({
        code: "custom",
        path: ["href"],
        message: "External CTA must be an absolute https:// URL.",
      });
    }
    if (val.type === "PHONE" && !val.href.startsWith("tel:")) {
      ctx.addIssue({
        code: "custom",
        path: ["href"],
        message: "Phone CTA href must be a tel: link.",
      });
    }
    if (val.type === "SCROLL" && !val.href.startsWith("#")) {
      ctx.addIssue({
        code: "custom",
        path: ["href"],
        message: "Scroll CTA href must be an in-page #anchor.",
      });
    }
  });

export type CtaInput = z.infer<typeof ctaInputSchema>;

/** Validate a URL destined for an <iframe src> (embedded map). */
export function isAllowedEmbedUrl(value: string): boolean {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    return (
      host === "www.google.com" ||
      host === "google.com" ||
      host.endsWith(".google.com") ||
      host === "maps.google.com" ||
      host.endsWith(".openstreetmap.org")
    );
  } catch {
    return false;
  }
}

/**
 * Accept what people actually paste from Google Maps — an `<iframe … src="…">`
 * snippet, a maps.app.goo.gl short link, or a place URL — and return an
 * embeddable URL. Falls back to a keyless address search embed.
 */
export function resolveMapEmbedUrl(
  mapEmbedUrl: string,
  addressLine: string,
): string | null {
  const raw = mapEmbedUrl.trim();

  if (raw) {
    const fromIframe = raw.match(/src=["']([^"']+)["']/i)?.[1] ?? raw;
    if (isAllowedEmbedUrl(fromIframe)) return fromIframe;
    // A plain google maps link → turn it into an embed.
    try {
      const u = new URL(fromIframe);
      if (/(^|\.)google\.com$/.test(u.hostname) || u.hostname === "maps.google.com") {
        u.searchParams.set("output", "embed");
        return u.toString();
      }
    } catch {
      /* not a URL — fall through to the address embed */
    }
  }

  if (!addressLine.trim()) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(
    addressLine,
  )}&z=15&output=embed`;
}

/** Directions link from an explicit URL, or built from the address. */
export function resolveDirectionsUrl(
  directionsUrl: string,
  addressLine: string,
): string | null {
  const raw = directionsUrl.trim();
  if (raw && isSafeExternalUrl(normalizeExternalUrl(raw))) {
    return normalizeExternalUrl(raw);
  }
  if (!addressLine.trim()) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    addressLine,
  )}`;
}
