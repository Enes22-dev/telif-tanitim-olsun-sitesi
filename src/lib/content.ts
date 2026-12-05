import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { LEGAL_SLUGS, type LegalSlug } from "@/lib/legal";
import { localize, localizeAll } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n.server";

/** True when an authenticated admin has turned on Draft Mode to preview drafts. */
export async function isPreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

/**
 * Read-side content helpers for the public site.
 *
 * Three layers:
 *  - `unstable_cache` persists the raw (all-locale) DB result across requests,
 *    tagged so admin actions can invalidate it instantly with `revalidateTag`.
 *  - `localize(row, locale)` overlays the visitor's language (cookie) after the
 *    cache, so one cached read serves every language.
 *  - React `cache` dedupes within a single render.
 *
 * Singleton rows are created by the seed and by the admin editors; readers fall
 * back to a sensible default if a row is somehow missing (fresh, unseeded DB).
 */

const DEFAULT_SETTINGS = {
  id: "default",
  siteName: "(Telif)-Tanıtım-Olsun-Sitesi",
  seoTitle: "(Telif)-Tanıtım-Olsun-Sitesi",
  seoDescription: "",
  externalMenuUrl: "https://telif-tanitim-olsun-sitesi.example",
  addressLine:
    "Kuruçeşme, Muallim Naci Cd. No:105, 34345 Beşiktaş/İstanbul",
  directionsUrl: "",
  mapEmbedUrl: "",
  reservationEmail: null,
  i18n: null,
  logoMediaId: null,
  faviconMediaId: null,
  ogImageId: null,
  updatedAt: new Date(0),
  phones: [] as never[],
  hours: [] as never[],
  socials: [] as never[],
  logoMedia: null,
  faviconMedia: null,
  ogImage: null,
};

const getSiteSettingsCached = unstable_cache(
  async () => {
    const row = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      include: {
        phones: { where: { isActive: true }, orderBy: { order: "asc" } },
        hours: { orderBy: { order: "asc" } },
        socials: { where: { isActive: true }, orderBy: { order: "asc" } },
        logoMedia: true,
        faviconMedia: true,
        ogImage: true,
      },
    });
    return row ?? DEFAULT_SETTINGS;
  },
  ["site-settings"],
  { tags: [TAGS.siteSettings] },
);

export const getSiteSettings = cache(async () => {
  const [row, locale] = await Promise.all([getSiteSettingsCached(), getLocale()]);
  const s = localize(row, locale);
  return {
    ...s,
    phones: localizeAll(s.phones, locale),
    hours: localizeAll(s.hours, locale),
  };
});

const HERO_FALLBACK = {
  id: "default",
  title: "(Telif)-Tanıtım-Olsun-Sitesi",
  subtitle: "",
  desktopVideoId: null,
  mobileVideoId: null,
  posterId: null,
  showScrollHint: true,
  introEnabled: true,
  introEyebrow: "Bir akşamdan fazlası",
  introTitle:
    "(Telif)-Tanıtım-Olsun-Sitesi, Kuruçeşme'de sıcak ışığın ve uzun sohbetlerin mekânı.",
  introBody:
    "İçerik bölümleri admin panelinden yayınlandığında burada görünecek.",
  reserveEnabled: true,
  reserveTitle: "Masanızı Ayırın",
  reserveBody: "Bu akşam için yerinizi ayırtın.",
  reserveCtaLabel: "Rezervasyon Yap",
  menuEyebrow: "Sofradan",
  menuTitle: "Sıcak sunumlar, dengeli tatlar.",
  menuBody: "Menümüz ayrı bir QR sistemde güncel tutuluyor.",
  menuCtaLabel: "Menüyü İncele",
  i18n: null,
  updatedAt: new Date(0),
  desktopVideo: null,
  mobileVideo: null,
  poster: null,
};

const getHeroCached = unstable_cache(
  async () => {
    const row = await prisma.hero.findUnique({
      where: { id: "default" },
      include: { desktopVideo: true, mobileVideo: true, poster: true },
    });
    return row ?? HERO_FALLBACK;
  },
  ["hero"],
  { tags: [TAGS.hero] },
);

export const getHero = cache(async () =>
  localize(await getHeroCached(), await getLocale()),
);

const sectionInclude = {
  image: true,
  mobileImage: true,
  video: true,
} as const;

const getPublishedSectionsCached = unstable_cache(
  async () =>
    prisma.homepageSection.findMany({
      where: { isActive: true, status: "PUBLISHED" },
      orderBy: { order: "asc" },
      include: sectionInclude,
    }),
  ["home-sections"],
  { tags: [TAGS.homeSections] },
);

export const getPublishedHomepageSections = cache(async () => {
  const locale = await getLocale();
  const rows = (await isPreview())
    ? await prisma.homepageSection.findMany({
        where: { isActive: true },
        orderBy: { order: "asc" },
        include: sectionInclude,
      })
    : await getPublishedSectionsCached();
  return localizeAll(rows, locale);
});

const getHomepageValuesCached = unstable_cache(
  async () =>
    prisma.homepageValue.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
    }),
  ["home-values"],
  { tags: [TAGS.homeValues] },
);

export const getHomepageValues = cache(async () =>
  localizeAll(await getHomepageValuesCached(), await getLocale()),
);

const DEFAULT_VALUES = [
  { title: "KALİTE", description: "Seçkin malzemeler, her detayda özen." },
  { title: "ESTETİK", description: "Mekânın her köşesinde karakter." },
  { title: "LEZZET", description: "Her tabakta dengeli bir deneyim." },
  { title: "DENEYİM", description: "Geceyi hatırlanır kılan atmosfer." },
];

/** Admin-side: guarantee the four brand values exist, then return them all. */
export async function ensureHomepageValues() {
  const count = await prisma.homepageValue.count();
  if (count === 0) {
    await prisma.homepageValue.createMany({
      data: DEFAULT_VALUES.map((v, i) => ({ ...v, order: i })),
    });
  }
  return prisma.homepageValue.findMany({ orderBy: { order: "asc" } });
}

const ABOUT_FALLBACK = {
  id: "default",
  title: "Hakkımızda",
  subtitle: "",
  introHtml: "",
  i18n: null,
  updatedAt: new Date(0),
  sections: [] as never[],
};

const getAboutPageCached = unstable_cache(
  async () => {
    const row = await prisma.aboutPage.findUnique({
      where: { id: "default" },
      include: {
        sections: {
          where: { isActive: true },
          orderBy: { order: "asc" },
          include: { image: true, mobileImage: true },
        },
      },
    });
    return row ?? ABOUT_FALLBACK;
  },
  ["about"],
  { tags: [TAGS.about] },
);

export const getAboutPage = cache(async () => {
  const [row, locale] = await Promise.all([getAboutPageCached(), getLocale()]);
  const page = localize(row, locale);
  return { ...page, sections: localizeAll(page.sections, locale) };
});

const RESERVATION_FALLBACK = {
  id: "default",
  title: "Masanızı Ayırın",
  descriptionHtml: "",
  showMobileStickyCta: true,
  i18n: null,
  backgroundId: null,
  updatedAt: new Date(0),
  background: null,
};

const getReservationSettingsCached = unstable_cache(
  async () => {
    const row = await prisma.reservationSettings.findUnique({
      where: { id: "default" },
      include: { background: true },
    });
    return row ?? RESERVATION_FALLBACK;
  },
  ["reservation-settings"],
  { tags: [TAGS.reservation] },
);

export const getReservationSettings = cache(async () =>
  localize(await getReservationSettingsCached(), await getLocale()),
);

export const getBackgrounds = cache(
  unstable_cache(
    async () => {
      const row = await prisma.backgrounds.findUnique({
        where: { id: "default" },
        include: {
          homeContent: true,
          homeValues: true,
          homeMenu: true,
          homeReserve: true,
          about: true,
          legal: true,
        },
      });
      return (
        row ?? {
          id: "default",
          homeContentId: null,
          homeValuesId: null,
          homeMenuId: null,
          homeReserveId: null,
          aboutId: null,
          legalId: null,
          updatedAt: new Date(0),
          homeContent: null,
          homeValues: null,
          homeMenu: null,
          homeReserve: null,
          about: null,
          legal: null,
        }
      );
    },
    ["backgrounds"],
    { tags: [TAGS.backgrounds] },
  ),
);

const getGlobalCtasCached = unstable_cache(
  async () => prisma.cta.findMany(),
  ["ctas"],
  { tags: [TAGS.ctas] },
);

export const getGlobalCtas = cache(async () => {
  const [rows, locale] = await Promise.all([getGlobalCtasCached(), getLocale()]);
  return Object.fromEntries(
    localizeAll(rows, locale).map((c) => [c.key, c]),
  );
});

const getLegalPageCached = unstable_cache(
  async (slug: string) =>
    prisma.legalPage.findFirst({ where: { slug, status: "PUBLISHED" } }),
  ["legal-page"],
  { tags: [TAGS.legal] },
);

export const getLegalPage = cache(async (slug: string) => {
  if (!LEGAL_SLUGS.includes(slug as LegalSlug)) return null;
  const locale = await getLocale();
  const row = (await isPreview())
    ? await prisma.legalPage.findFirst({ where: { slug } })
    : await getLegalPageCached(slug);
  return row ? localize(row, locale) : null;
});
