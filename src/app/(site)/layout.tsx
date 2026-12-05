import type { ReactNode } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { StructuredData } from "@/components/site/StructuredData";
import { PreviewBanner } from "@/components/site/PreviewBanner";
import { getSiteSettings } from "@/lib/content";
import { getLocale } from "@/lib/i18n.server";
import { LOCALE_META } from "@/lib/i18n";
import { ui } from "@/lib/ui-strings";
import { buildPrimaryNav, reservationCta } from "@/lib/navigation";
import { legalNav } from "@/lib/legal";
import { toTelHref } from "@/lib/links";
import { mediaUrl } from "@/lib/media/url";

/**
 * Public pages are dynamic (the language cookie is read per request) but the
 * content readers (src/lib/content.ts) stay cached and tag-invalidated, so
 * admin edits still show instantly with negligible DB load.
 */

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  const favicon = mediaUrl(s.faviconMedia);
  const ogImage = mediaUrl(s.ogImage, "optimized");
  return {
    title: { default: s.seoTitle || s.siteName, template: `%s · ${s.siteName}` },
    description: s.seoDescription || undefined,
    applicationName: s.siteName,
    ...(favicon ? { icons: { icon: favicon } } : {}),
    openGraph: {
      title: s.seoTitle || s.siteName,
      description: s.seoDescription || undefined,
      siteName: s.siteName,
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, locale, hdrs] = await Promise.all([
    getSiteSettings(),
    getLocale(),
    headers(),
  ]);
  const nonce = hdrs.get("x-nonce") ?? undefined;
  const t = ui(locale);
  const nav = buildPrimaryNav(settings.externalMenuUrl, t);
  const firstPhone = settings.phones[0];
  const primaryPhone = firstPhone
    ? {
        display: firstPhone.displayNumber,
        tel: toTelHref(firstPhone.internationalNumber),
      }
    : null;

  const dir = LOCALE_META[locale].dir;

  return (
    <div dir={dir} lang={locale} style={{ display: "contents" }}>
      {/* Correct <html lang/dir> for this locale (root layout is static). */}
      <script
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang=${JSON.stringify(
            locale,
          )};document.documentElement.dir=${JSON.stringify(dir)};`,
        }}
      />
      <StructuredData />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-accent focus:bg-bg-deep focus:px-4 focus:py-2 focus:text-sm"
      >
        {t.skipToContent}
      </a>
      <SiteHeader
        siteName={settings.siteName}
        logoUrl={mediaUrl(settings.logoMedia, "optimized")}
        nav={nav}
        reservation={reservationCta(t)}
        primaryPhone={primaryPhone}
        locale={locale}
        labels={{
          mainMenu: t.header.mainMenu,
          mobileMenu: t.header.mobileMenu,
          openMenu: t.header.openMenu,
          closeMenu: t.header.closeMenu,
          homeAria: t.header.homeAria,
          callNow: t.reservation.callNow,
        }}
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter
        year={new Date().getFullYear()}
        socials={settings.socials.map((s) => ({
          platform: s.platform,
          url: s.url,
        }))}
        legal={legalNav(locale)}
        labels={{ legalNav: t.footer.legalNav, rights: t.footer.rights }}
      />
      <PreviewBanner />
    </div>
  );
}
