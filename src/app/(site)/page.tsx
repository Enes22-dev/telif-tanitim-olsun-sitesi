import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { CtaLink } from "@/components/ui/CtaLink";
import { HeroBackdrop } from "@/components/site/HeroBackdrop";
import { RevealSection } from "@/components/site/RevealSection";
import { SectionMedia } from "@/components/site/SectionMedia";
import { SectionBackdrop } from "@/components/site/SectionBackdrop";
import { ValueMark } from "@/components/site/ValueMark";
import { mediaSrcSet, mediaUrl } from "@/lib/media/url";
import {
  getBackgrounds,
  getHero,
  getHomepageValues,
  getPublishedHomepageSections,
  getSiteSettings,
} from "@/lib/content";
import { getLocale } from "@/lib/i18n.server";
import { ui } from "@/lib/ui-strings";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

function toMediaLike(
  m:
    | {
        storageKey: string;
        altText: string | null;
        mimeType: string;
        variants: unknown;
      }
    | null,
) {
  return m
    ? {
        storageKey: m.storageKey,
        altText: m.altText,
        mimeType: m.mimeType,
        variants: m.variants,
      }
    : null;
}

export default async function HomePage() {
  const [hero, settings, sections, values, bg, locale] = await Promise.all([
    getHero(),
    getSiteSettings(),
    getPublishedHomepageSections(),
    getHomepageValues(),
    getBackgrounds(),
    getLocale(),
  ]);
  const t = ui(locale);

  const posterUrl = mediaUrl(hero.poster, "optimized");
  const posterSrcSet = mediaSrcSet(hero.poster);

  return (
    <>
      {posterUrl && (
        <link
          rel="preload"
          as="image"
          href={posterUrl}
          imageSrcSet={posterSrcSet ?? undefined}
          imageSizes="100vw"
          fetchPriority="high"
        />
      )}

      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
        <HeroBackdrop
          poster={toMediaLike(hero.poster)}
          desktopVideo={toMediaLike(hero.desktopVideo)}
          mobileVideo={toMediaLike(hero.mobileVideo)}
        />
        <Container className="pb-24 pt-[calc(var(--header-h)+3rem)] sm:pb-28">
          <p className="eyebrow mb-5">{settings.addressLine.split(",")[0]}</p>
          <h1 className="max-w-3xl text-[clamp(2.6rem,7vw,5.25rem)] text-text">
            {hero.title}
          </h1>
          {hero.subtitle && (
            <p className="mt-5 max-w-xl text-base leading-relaxed text-text-soft sm:text-lg">
              {hero.subtitle}
            </p>
          )}
          <div className="mt-9 flex flex-wrap gap-3">
            <CtaLink
              label={t.home.heroReserve}
              type="INTERNAL"
              href="/rezervasyon"
              variant="primary"
            />
            <CtaLink
              label={t.home.heroMenu}
              type="EXTERNAL"
              href={settings.externalMenuUrl}
              variant="ghost"
            />
          </div>
        </Container>

        {hero.showScrollHint && (
          <a
            href="#hikaye"
            className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[0.65rem] uppercase tracking-[0.28em] text-muted transition-colors hover:text-text"
          >
            {t.home.scrollHint}
          </a>
        )}
      </section>

      {/* ── Alternating content sections ───────────────────── */}
      <SectionBackdrop media={bg.homeContent}>
      <div id="hikaye">
        {hero.introEnabled && (hero.introTitle || hero.introBody) && (
          <RevealSection animation="FADE_UP">
            <Container className="py-28">
              {hero.introEyebrow && (
                <p className="eyebrow mb-4">{hero.introEyebrow}</p>
              )}
              {hero.introTitle && (
                <h2 className="max-w-2xl text-[clamp(1.9rem,4.5vw,3.25rem)]">
                  {hero.introTitle}
                </h2>
              )}
              {hero.introBody && (
                <p className="prose-editorial mt-6">{hero.introBody}</p>
              )}
            </Container>
          </RevealSection>
        )}
        {sections.length > 0 &&
          sections.map((section) => {
            const imageLeft = section.alignment === "IMAGE_LEFT";
            return (
              <RevealSection key={section.id} animation={section.animation}>
                <Container className="grid items-center gap-10 py-24 md:grid-cols-2 md:gap-16">
                  <div className={imageLeft ? "md:order-2" : ""}>
                    {section.subtitle && (
                      <p className="eyebrow mb-4">{section.subtitle}</p>
                    )}
                    <h2 className="text-[clamp(1.8rem,4vw,2.9rem)]">
                      {section.title}
                    </h2>
                    {section.bodyHtml && (
                      <div
                        className="prose-editorial mt-5"
                        dangerouslySetInnerHTML={{ __html: section.bodyHtml }}
                      />
                    )}
                    {section.ctaEnabled &&
                      section.ctaLabel &&
                      section.ctaType &&
                      section.ctaHref && (
                        <div className="mt-7">
                          <CtaLink
                            label={section.ctaLabel}
                            type={section.ctaType}
                            href={section.ctaHref}
                            target={
                              section.ctaTarget === "BLANK" ? "BLANK" : "SELF"
                            }
                            variant="underline"
                          />
                        </div>
                      )}
                  </div>
                  <div
                    className={`aspect-[4/5] w-full overflow-hidden bg-surface ${
                      imageLeft ? "md:order-1" : ""
                    }`}
                  >
                    <SectionMedia
                      video={section.video}
                      image={section.image}
                      alt={section.image?.altText ?? section.title}
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                  </div>
                </Container>
              </RevealSection>
            );
          })}
      </div>
      </SectionBackdrop>

      {/* ── Reservation band ───────────────────────────────── */}
      {hero.reserveEnabled && (
        <SectionBackdrop media={bg.homeReserve}>
          <RevealSection>
            <Container className="border-y border-border py-24 text-center">
              <h2 className="mx-auto max-w-2xl text-[clamp(2rem,5vw,3.5rem)]">
                {hero.reserveTitle}
              </h2>
              {hero.reserveBody && (
                <p className="mx-auto mt-4 max-w-md text-text-soft">
                  {hero.reserveBody}
                </p>
              )}
              <div className="mt-8 flex justify-center">
                <CtaLink
                  label={hero.reserveCtaLabel}
                  type="INTERNAL"
                  href="/rezervasyon"
                  variant="primary"
                />
              </div>
            </Container>
          </RevealSection>
        </SectionBackdrop>
      )}

      {/* ── Menu preview ───────────────────────────────────── */}
      <SectionBackdrop media={bg.homeMenu}>
        <RevealSection>
          <Container className="py-24">
            {hero.menuEyebrow && <p className="eyebrow mb-4">{hero.menuEyebrow}</p>}
            <h2 className="max-w-2xl text-[clamp(1.8rem,4vw,2.9rem)]">
              {hero.menuTitle}
            </h2>
            {hero.menuBody && (
              <p className="prose-editorial mt-5">{hero.menuBody}</p>
            )}
            <div className="mt-7">
              <CtaLink
                label={hero.menuCtaLabel}
                type="EXTERNAL"
                href={settings.externalMenuUrl}
                variant="underline"
              />
            </div>
          </Container>
        </RevealSection>
      </SectionBackdrop>

      {/* ── Values ─────────────────────────────────────────── */}
      {values.length > 0 && (
        <SectionBackdrop media={bg.homeValues}>
          <RevealSection>
            <Container className="py-24">
              <p className="eyebrow mb-10">{t.home.valuesEyebrow}</p>
              <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                {values.map((v, i) => (
                  <div key={v.id}>
                    <ValueMark
                      index={i}
                      className="mb-5 h-11 w-11 text-accent"
                    />
                    <h3 className="text-xl uppercase tracking-[0.14em]">
                      {v.title}
                    </h3>
                    {v.description && (
                      <p className="mt-3 text-sm leading-relaxed text-text-soft">
                        {v.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Container>
          </RevealSection>
        </SectionBackdrop>
      )}

      <div className="pb-10 text-center">
        <Link
          href="/hakkimizda"
          className="text-[0.72rem] uppercase tracking-[0.18em] text-muted transition-colors hover:text-text"
        >
          {t.home.aboutLink}
        </Link>
      </div>
    </>
  );
}
