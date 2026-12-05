import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";

/**
 * Fixed interface copy (labels, aria text, fallbacks) in all three languages.
 * Editable content lives in the database; this is only the chrome. Turkish is
 * the source; `en`/`ar` may omit a key to fall back to it.
 */
export type UiStrings = typeof TR;

const TR = {
  skipToContent: "İçeriğe geç",
  nav: {
    home: "Ana Sayfa",
    about: "Hakkımızda",
    menu: "Menü",
    reserve: "Rezervasyon Yap",
  },
  header: {
    mainMenu: "Ana menü",
    mobileMenu: "Mobil menü",
    openMenu: "Menüyü aç",
    closeMenu: "Menüyü kapat",
    homeAria: "ana sayfa",
    language: "Dil / Language",
  },
  home: {
    valuesEyebrow: "Bizi farklı kılan",
    aboutLink: "Hakkımızda →",
    heroReserve: "Rezervasyon Yap",
    heroMenu: "Menü",
    scrollHint: "Aşağı Kaydır ↓",
  },
  about: {
    eyebrow: "(Telif)-Tanıtım-Olsun-Sitesi",
    reserve: "Rezervasyon Yap",
    viewMenu: "Menüyü Gör",
  },
  reservation: {
    eyebrow: "Rezervasyon",
    metaDescription:
      "(Telif)-Tanıtım-Olsun-Sitesi'da yerinizi ayırtmak için telefonla bize ulaşın.",
    lede: "(Telif)-Tanıtım-Olsun-Sitesi'da yerinizi ayırtmak için bizimle telefon üzerinden iletişime geçebilirsiniz.",
    phone: "Telefon",
    phoneSoon: "Telefon numarası yakında admin panelinden eklenecek.",
    callNow: "Hemen Ara",
    address: "Adres",
    directions: "Yol Tarifi Al",
    hours: "Çalışma Saatleri",
    hoursFallback: "Her Gün 09:00 – 05:00",
    closed: "Kapalı",
    findUs: "Bizi Bulun",
    mapTitle: "(Telif)-Tanıtım-Olsun-Sitesi konumu",
    openInMaps: "Google Maps'te Aç",
  },
  legal: {
    eyebrow: "Yasal Metinler",
    effectiveDate: "Yürürlük tarihi:",
    notPublished:
      "Bu metin henüz yayınlanmadı. İçerik admin panelinden eklendiğinde burada görünecek.",
  },
  footer: {
    legalNav: "Yasal metinler",
    rights: "Tüm hakları saklıdır.",
  },
};

const EN: DeepPartial<UiStrings> = {
  skipToContent: "Skip to content",
  nav: { home: "Home", about: "About", menu: "Menu", reserve: "Book a Table" },
  header: {
    mainMenu: "Main menu",
    mobileMenu: "Mobile menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    homeAria: "home",
    language: "Language",
  },
  home: {
    valuesEyebrow: "What sets us apart",
    aboutLink: "About us →",
    heroReserve: "Book a Table",
    heroMenu: "Menu",
    scrollHint: "Scroll Down ↓",
  },
  about: {
    eyebrow: "(Telif)-Tanıtım-Olsun-Sitesi",
    reserve: "Book a Table",
    viewMenu: "View the Menu",
  },
  reservation: {
    eyebrow: "Reservations",
    metaDescription: "Call us to book your table at (Telif)-Tanıtım-Olsun-Sitesi.",
    lede: "To reserve your table at (Telif)-Tanıtım-Olsun-Sitesi, please get in touch with us by phone.",
    phone: "Phone",
    phoneSoon: "A phone number will be added from the admin panel soon.",
    callNow: "Call Now",
    address: "Address",
    directions: "Get Directions",
    hours: "Opening Hours",
    hoursFallback: "Every day 09:00 – 05:00",
    closed: "Closed",
    findUs: "Find Us",
    mapTitle: "(Telif)-Tanıtım-Olsun-Sitesi location",
    openInMaps: "Open in Google Maps",
  },
  legal: {
    eyebrow: "Legal",
    effectiveDate: "Effective date:",
    notPublished:
      "This document has not been published yet. It will appear here once added from the admin panel.",
  },
  footer: { legalNav: "Legal", rights: "All rights reserved." },
};

const AR: DeepPartial<UiStrings> = {
  skipToContent: "تخطَّ إلى المحتوى",
  nav: { home: "الرئيسية", about: "من نحن", menu: "القائمة", reserve: "احجز طاولة" },
  header: {
    mainMenu: "القائمة الرئيسية",
    mobileMenu: "قائمة الجوال",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    homeAria: "الصفحة الرئيسية",
    language: "اللغة",
  },
  home: {
    valuesEyebrow: "ما يميّزنا",
    aboutLink: "من نحن ←",
    heroReserve: "احجز طاولة",
    heroMenu: "القائمة",
    scrollHint: "مرِّر للأسفل ↓",
  },
  about: {
    eyebrow: "(Telif)-Tanıtım-Olsun-Sitesi",
    reserve: "احجز طاولة",
    viewMenu: "عرض القائمة",
  },
  reservation: {
    eyebrow: "الحجوزات",
    metaDescription: "اتصل بنا لحجز طاولتك في (Telif)-Tanıtım-Olsun-Sitesi.",
    lede: "لحجز طاولتك في (Telif)-Tanıtım-Olsun-Sitesi، يُرجى التواصل معنا هاتفياً.",
    phone: "الهاتف",
    phoneSoon: "سيُضاف رقم الهاتف من لوحة الإدارة قريباً.",
    callNow: "اتصل الآن",
    address: "العنوان",
    directions: "احصل على الاتجاهات",
    hours: "ساعات العمل",
    hoursFallback: "كل يوم 09:00 – 05:00",
    closed: "مغلق",
    findUs: "موقعنا",
    mapTitle: "موقع (Telif)-Tanıtım-Olsun-Sitesi",
    openInMaps: "افتح في خرائط Google",
  },
  legal: {
    eyebrow: "المستندات القانونية",
    effectiveDate: "تاريخ السريان:",
    notPublished:
      "لم يُنشر هذا المستند بعد. سيظهر هنا بمجرد إضافته من لوحة الإدارة.",
  },
  footer: { legalNav: "قانوني", rights: "جميع الحقوق محفوظة." },
};

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

function merge<T>(base: T, over: DeepPartial<T> | undefined): T {
  if (!over) return base;
  const out = { ...base } as T;
  for (const key of Object.keys(over) as (keyof T)[]) {
    const o = over[key] as unknown;
    const b = base[key];
    out[key] =
      o && typeof o === "object" && b && typeof b === "object"
        ? merge(b, o as DeepPartial<typeof b>)
        : (o as T[keyof T]);
  }
  return out;
}

const BY_LOCALE: Record<Locale, UiStrings> = {
  tr: TR,
  en: merge(TR, EN),
  ar: merge(TR, AR),
};

export function ui(locale: Locale): UiStrings {
  return BY_LOCALE[locale] ?? BY_LOCALE[DEFAULT_LOCALE];
}
