import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";

/** The five legal documents. Slugs are also the public routes. */
export const LEGAL_SLUGS = [
  "kvkk",
  "kgkk",
  "aydinlatma-metni",
  "gizlilik-politikasi",
  "cerez-politikasi",
] as const;

export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export const LEGAL_TITLES: Record<LegalSlug, string> = {
  kvkk: "KVKK",
  kgkk: "KGKK",
  "aydinlatma-metni": "Aydınlatma Metni",
  "gizlilik-politikasi": "Gizlilik Politikası",
  "cerez-politikasi": "Çerez Politikası",
};

/** Short footer labels per locale. KVKK/KGKK are Turkish legal acronyms — kept. */
const LEGAL_LABELS: Record<Locale, Record<LegalSlug, string>> = {
  tr: {
    kvkk: "KVKK",
    kgkk: "KGKK",
    "aydinlatma-metni": "Aydınlatma Metni",
    "gizlilik-politikasi": "Gizlilik Politikası",
    "cerez-politikasi": "Çerez Politikası",
  },
  en: {
    kvkk: "KVKK",
    kgkk: "CCTV Notice",
    "aydinlatma-metni": "Privacy Notice",
    "gizlilik-politikasi": "Privacy Policy",
    "cerez-politikasi": "Cookie Policy",
  },
  ar: {
    kvkk: "KVKK",
    kgkk: "إشعار المراقبة",
    "aydinlatma-metni": "إشعار الخصوصية",
    "gizlilik-politikasi": "سياسة الخصوصية",
    "cerez-politikasi": "سياسة ملفات تعريف الارتباط",
  },
};

export function legalNav(
  locale: Locale = DEFAULT_LOCALE,
): { slug: LegalSlug; label: string }[] {
  const labels = LEGAL_LABELS[locale] ?? LEGAL_LABELS[DEFAULT_LOCALE];
  return LEGAL_SLUGS.map((slug) => ({
    slug,
    label: labels[slug].toLocaleUpperCase(locale === "ar" ? "ar" : "tr-TR"),
  }));
}
