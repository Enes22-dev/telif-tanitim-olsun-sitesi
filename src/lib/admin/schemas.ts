import { z } from "zod";
import {
  isAllowedInternalRoute,
  isSafeExternalUrl,
  isValidInternationalNumber,
  normalizeExternalUrl,
  normalizeInternationalNumber,
} from "@/lib/links";
import { LEGAL_SLUGS } from "@/lib/legal";
import { sanitizeRichText, stripHtml } from "@/lib/sanitize";

/** Leaf keys inside `i18n` that hold rich HTML rather than plain text. */
const RICH_LEAVES = new Set(["bodyHtml", "descriptionHtml", "introHtml"]);
const SAFE_LEAF_KEY = /^[A-Za-z][A-Za-z0-9]{0,40}$/;
const MAX_LEAVES_PER_LOCALE = 60;
const MAX_LEAF_CHARS = 64_000; // one rich legal body, comfortably

/**
 * Normalize the nested `{ en: {…}, ar: {…} }` translation payload: reject unsafe
 * / oversized keys, sanitize each leaf (rich vs. plain), drop empty strings and
 * empty locales. Always returns a plain object so the column can be cleared
 * when every box is emptied.
 */
function normalizeI18n(v: unknown): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  if (!v || typeof v !== "object") return out;
  for (const locale of ["en", "ar"] as const) {
    const bag = (v as Record<string, unknown>)[locale];
    if (!bag || typeof bag !== "object") continue;
    const clean: Record<string, string> = {};
    let n = 0;
    for (const [k, raw] of Object.entries(bag as Record<string, unknown>)) {
      if (typeof raw !== "string" || !SAFE_LEAF_KEY.test(k)) continue;
      if (k === "constructor" || k === "prototype" || k === "hasOwnProperty") {
        continue;
      }
      if (++n > MAX_LEAVES_PER_LOCALE) break;
      const capped = raw.slice(0, MAX_LEAF_CHARS);
      const value = RICH_LEAVES.has(k)
        ? sanitizeRichText(capped)
        : stripHtml(capped);
      if (value.trim() !== "") clean[k] = value;
    }
    if (Object.keys(clean).length > 0) out[locale] = clean;
  }
  return out;
}

/** Optional translation overrides for a form's translatable fields. */
export const i18nField = z.unknown().optional().transform(normalizeI18n);

const trimmed = (max: number) => z.string().trim().max(max);

/** Optional foreign-key id from a <select>/hidden input: "" ⇒ null. */
const mediaId = z
  .string()
  .trim()
  .max(40)
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null));

/**
 * An HTML checkbox. An unchecked box submits nothing, so the key is simply
 * absent — `preprocess` still runs and maps that (and "false"/null) to `false`;
 * "on"/"true" map to `true`.
 */
const zCheckbox = z.preprocess(
  (v) => v === "on" || v === "true",
  z.boolean(),
);

/** FormData repeated fields arrive as a string when there's exactly one entry. */
const asArray = <T extends z.ZodType>(item: T) =>
  z.preprocess(
    (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]),
    z.array(item),
  );
// ── Reservation ──────────────────────────────────────────────

export const reservationCopySchema = z.object({
  title: trimmed(120).min(1, "Başlık gerekli."),
  descriptionHtml: z.string().max(4000).default(""),
  showMobileStickyCta: zCheckbox,
  backgroundId: mediaId,
  i18n: i18nField,
});

export const reservationLocationSchema = z.object({
  addressLine: trimmed(300).min(1, "Adres gerekli."),
  directionsUrl: z
    .string()
    .trim()
    .max(600)
    .transform((v) => (v ? normalizeExternalUrl(v) : ""))
    .refine((v) => v === "" || isSafeExternalUrl(v), {
      message: "Geçerli bir adres girin (Google Maps bağlantısı önerilir).",
    }),
  // Accepts an <iframe …> snippet or a Google Maps / OpenStreetMap URL; the
  // reservation page also falls back to an address-based embed, so this is
  // optional and lenient.
  mapEmbedUrl: z
    .string()
    .trim()
    .max(2000)
    .refine(
      (v) =>
        v === "" ||
        /google\.[a-z.]+\/maps|maps\.google|openstreetmap\.org|<iframe/i.test(v),
      { message: "Google Haritalar 'Harita yerleştir' kodunu ya da bağlantısını yapıştırın." },
    ),
});

export const phoneSchema = z.object({
  id: z.string().trim().optional(),
  displayNumber: trimmed(40).optional(),
  internationalNumber: z
    .string()
    .trim()
    .max(24)
    .transform(normalizeInternationalNumber)
    .refine(isValidInternationalNumber, {
      message:
        "Numara tanınmadı. Başında 0 olmadan yazın (örn. 533 277 40 50) ya da +90 ile.",
    }),
  label: trimmed(40).optional(),
  isActive: zCheckbox,
  i18n: i18nField,
});

/** Pretty display form of a +90 number: "0533 277 40 50". */
export function formatDisplayNumber(intl: string): string {
  const m = intl.match(/^\+90(\d{3})(\d{3})(\d{2})(\d{2})$/);
  if (m) return `0${m[1]} ${m[2]} ${m[3]} ${m[4]}`;
  return intl;
}

export const deleteByIdSchema = z.object({ id: z.string().min(1) });
export const reorderSchema = z.object({ id: asArray(z.string()).pipe(z.array(z.string()).min(1)) });

export const openingHourSchema = z.object({
  id: asArray(z.string()).pipe(z.array(z.string()).min(1)),
  opensAt: asArray(z.string().regex(/^\d{2}:\d{2}$/, "SS:DD")),
  closesAt: asArray(z.string().regex(/^\d{2}:\d{2}$/, "SS:DD")),
  closed: asArray(z.string()),
});

// ── Site settings (identity / SEO / socials) ─────────────────

export const siteIdentitySchema = z.object({
  siteName: trimmed(120).min(1, "Site adı gerekli."),
  seoTitle: trimmed(160).min(1, "SEO başlığı gerekli."),
  seoDescription: trimmed(320),
  externalMenuUrl: z
    .string()
    .trim()
    .max(600)
    .transform((v) => (v ? normalizeExternalUrl(v) : v))
    .refine(isSafeExternalUrl, { message: "Geçerli bir adres girin." }),
  instagramUrl: z
    .string()
    .trim()
    .max(300)
    .transform((v) => (v ? normalizeExternalUrl(v) : ""))
    .refine((v) => v === "" || isSafeExternalUrl(v), {
      message: "Geçerli bir Instagram adresi girin.",
    }),
  logoMediaId: mediaId,
  faviconMediaId: mediaId,
  ogImageId: mediaId,
  i18n: i18nField,
});

// ── Homepage ────────────────────────────────────────────────

export const heroSchema = z.object({
  title: trimmed(160).min(1, "Başlık gerekli."),
  subtitle: trimmed(240),
  showScrollHint: zCheckbox,
  posterId: mediaId,
  desktopVideoId: mediaId,
  mobileVideoId: mediaId,
  i18n: i18nField,
});

export const homeIntroSchema = z.object({
  introEnabled: zCheckbox,
  introEyebrow: trimmed(80),
  introTitle: trimmed(240).min(1, "Başlık gerekli."),
  introBody: trimmed(600),
  i18n: i18nField,
});

export const homeReserveSchema = z.object({
  reserveEnabled: zCheckbox,
  reserveTitle: trimmed(160).min(1, "Başlık gerekli."),
  reserveBody: trimmed(400),
  reserveCtaLabel: trimmed(60).min(1, "Buton metni gerekli."),
  i18n: i18nField,
});

export const menuPreviewSchema = z.object({
  menuEyebrow: trimmed(60),
  menuTitle: trimmed(160).min(1, "Başlık gerekli."),
  menuBody: trimmed(400),
  menuCtaLabel: trimmed(60).min(1, "Buton metni gerekli."),
  i18n: i18nField,
});

export const backgroundsSchema = z.object({
  homeContentId: mediaId,
  homeValuesId: mediaId,
  homeMenuId: mediaId,
  homeReserveId: mediaId,
  aboutId: mediaId,
  legalId: mediaId,
});

const ctaTypeEnum = z.enum(["INTERNAL", "EXTERNAL", "PHONE", "SCROLL"]);
const alignmentEnum = z.enum(["IMAGE_LEFT", "IMAGE_RIGHT"]);
const animationEnum = z.enum([
  "NONE",
  "FADE",
  "FADE_UP",
  "SLIDE",
  "CLIP_REVEAL",
  "SCALE",
  "PARALLAX",
]);
const sectionTypeEnum = z.enum([
  "IMAGE_TEXT",
  "ATMOSPHERE",
  "EXPERIENCE",
  "MENU_PREVIEW",
  "RESERVATION_BAND",
  "GALLERY",
]);

const sectionBase = {
  type: sectionTypeEnum.default("IMAGE_TEXT"),
  title: trimmed(160),
  subtitle: trimmed(120),
  bodyHtml: z.string().max(8000).default(""),
  imageId: mediaId,
  mobileImageId: mediaId,
  videoId: mediaId,
  alignment: alignmentEnum,
  animation: animationEnum,
  isActive: zCheckbox,
  status: z.enum(["DRAFT", "PUBLISHED"]),
  ctaEnabled: zCheckbox,
  ctaLabel: trimmed(60).optional(),
  ctaType: ctaTypeEnum.optional(),
  ctaHref: trimmed(500).optional(),
  ctaTarget: z.enum(["SELF", "BLANK"]).default("SELF"),
  i18n: i18nField,
};

type SectionCta = {
  ctaEnabled: boolean;
  ctaLabel?: string;
  ctaType?: string;
  ctaHref?: string;
};

/** Coerce a typed CTA href into the right shape for its type before validation. */
function normalizeCta<T extends SectionCta>(val: T): T {
  if (!val.ctaEnabled) {
    return { ...val, ctaLabel: undefined, ctaType: undefined, ctaHref: "" };
  }
  let href = (val.ctaHref ?? "").trim();
  switch (val.ctaType) {
    case "EXTERNAL":
      href = normalizeExternalUrl(href);
      break;
    case "PHONE":
      href = href.startsWith("tel:")
        ? href
        : `tel:${normalizeInternationalNumber(href)}`;
      break;
    case "SCROLL":
      if (href && !href.startsWith("#")) href = `#${href.replace(/^#+/, "")}`;
      break;
    case "INTERNAL":
      if (href && !href.startsWith("/")) href = `/${href.replace(/^\/+/, "")}`;
      break;
  }
  return { ...val, ctaHref: href };
}

const validateCta = (val: SectionCta, ctx: z.RefinementCtx) => {
  if (!val.ctaEnabled) return;
  if (!val.ctaLabel)
    ctx.addIssue({ code: "custom", path: ["ctaLabel"], message: "Buton metni gerekli." });
  if (!val.ctaType)
    ctx.addIssue({ code: "custom", path: ["ctaType"], message: "Buton türü gerekli." });
  const href = val.ctaHref ?? "";
  if (val.ctaType === "INTERNAL" && !isAllowedInternalRoute(href))
    ctx.addIssue({ code: "custom", path: ["ctaHref"], message: "Listeden bir sayfa seçin." });
  if (val.ctaType === "EXTERNAL" && !isSafeExternalUrl(href))
    ctx.addIssue({ code: "custom", path: ["ctaHref"], message: "Geçerli bir adres girin (örn. telif-tanitim-olsun-sitesi.example)." });
  if (val.ctaType === "PHONE" && !isValidInternationalNumber(href.replace(/^tel:/, "")))
    ctx.addIssue({ code: "custom", path: ["ctaHref"], message: "Telefon numarasını 0'sız yazın (örn. 533 277 40 50)." });
  if (val.ctaType === "SCROLL" && !/^#[\w-]+$/.test(href))
    ctx.addIssue({ code: "custom", path: ["ctaHref"], message: "#bolum-adi biçiminde yazın." });
};

export const homepageSectionCreateSchema = z
  .object(sectionBase)
  .transform(normalizeCta)
  .superRefine(validateCta);

export const homepageSectionUpdateSchema = z
  .object({ id: z.string().min(1), ...sectionBase })
  .transform(normalizeCta)
  .superRefine(validateCta);

export const homepageValueSchema = z.object({
  id: z.string().trim().optional(),
  title: trimmed(60).min(1, "Başlık gerekli."),
  description: trimmed(200),
  isActive: zCheckbox,
  i18n: i18nField,
});

// ── About page ──────────────────────────────────────────────

export const aboutPageSchema = z.object({
  title: trimmed(160).min(1, "Başlık gerekli."),
  subtitle: trimmed(240),
  introHtml: z.string().max(8000).default(""),
  i18n: i18nField,
});

const aboutSectionBase = {
  title: trimmed(160),
  bodyHtml: z.string().max(8000).default(""),
  imageId: mediaId,
  mobileImageId: mediaId,
  alignment: alignmentEnum,
  isActive: zCheckbox,
  i18n: i18nField,
};

export const aboutSectionCreateSchema = z.object(aboutSectionBase);
export const aboutSectionUpdateSchema = z.object({
  id: z.string().min(1),
  ...aboutSectionBase,
});

// ── Legal pages ─────────────────────────────────────────────

export const legalPageSchema = z.object({
  slug: z.enum(LEGAL_SLUGS),
  title: trimmed(160).min(1, "Başlık gerekli."),
  subtitle: trimmed(240),
  bodyHtml: z.string().max(60000).default(""),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  effectiveDate: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), {
      message: "Tarih biçimi: YYYY-AA-GG",
    })
    .optional(),
  i18n: i18nField,
});

