import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { CtaLink } from "@/components/ui/CtaLink";
import { getReservationSettings, getSiteSettings } from "@/lib/content";
import { getLocale } from "@/lib/i18n.server";
import { ui } from "@/lib/ui-strings";
import {
  resolveDirectionsUrl,
  resolveMapEmbedUrl,
  toTelHref,
} from "@/lib/links";
import { MediaImage } from "@/components/site/MediaImage";

export async function generateMetadata(): Promise<Metadata> {
  const [r, locale] = await Promise.all([getReservationSettings(), getLocale()]);
  return {
    title: r.title,
    description: ui(locale).reservation.metaDescription,
    alternates: { canonical: "/rezervasyon" },
  };
}

export default async function ReservationPage() {
  const [reservation, settings, locale] = await Promise.all([
    getReservationSettings(),
    getSiteSettings(),
    getLocale(),
  ]);
  const t = ui(locale).reservation;

  const phones = settings.phones;
  const primary = phones[0];
  const mapEmbed = resolveMapEmbedUrl(settings.mapEmbedUrl, settings.addressLine);
  const directions = resolveDirectionsUrl(
    settings.directionsUrl,
    settings.addressLine,
  );
  const bg = reservation.background;

  return (
    <div className="bg-bg">
      <div className="relative">
        {bg && (
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <MediaImage
              media={bg}
              alt=""
              sizes="100vw"
              className="h-full w-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-bg/40 via-bg/80 to-bg" />
          </div>
        )}
        <Container className="pb-14 pt-[calc(var(--header-h)+5rem)]">
        <p className="eyebrow mb-5">{t.eyebrow}</p>
        <h1 className="max-w-3xl text-[clamp(2.4rem,6vw,4.25rem)]">
          {reservation.title}
        </h1>
        {reservation.descriptionHtml ? (
          <div
            className="prose-editorial mt-5"
            dangerouslySetInnerHTML={{ __html: reservation.descriptionHtml }}
          />
        ) : (
          <p className="mt-5 max-w-xl text-lg text-text-soft">{t.lede}</p>
        )}
        </Container>
      </div>

      <Container className="grid gap-14 border-t border-border py-14 md:grid-cols-2 md:gap-20">
        {/* Contact column */}
        <div className="flex flex-col gap-10">
          <section>
            <h2 className="eyebrow mb-4 text-muted">{t.phone}</h2>
            {phones.length === 0 ? (
              <p className="text-text-soft">{t.phoneSoon}</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {phones.map((p) => (
                  <li key={p.id}>
                    <a
                      href={toTelHref(p.internationalNumber)}
                      className="font-display text-2xl text-text transition-colors hover:text-accent-strong sm:text-3xl"
                    >
                      {p.displayNumber}
                    </a>
                    {p.label && (
                      <span className="ml-3 text-xs uppercase tracking-[0.16em] text-muted">
                        {p.label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {primary && (
              <div className="mt-6">
                <CtaLink
                  label={t.callNow}
                  type="PHONE"
                  href={toTelHref(primary.internationalNumber)}
                  variant="primary"
                />
              </div>
            )}
          </section>

          <section>
            <h2 className="eyebrow mb-3 text-muted">{t.address}</h2>
            {directions ? (
              <a
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-soft transition-colors hover:text-text"
              >
                {settings.addressLine}
              </a>
            ) : (
              <p className="text-text-soft">{settings.addressLine}</p>
            )}
            {directions && (
              <div className="mt-5">
                <CtaLink
                  label={t.directions}
                  type="EXTERNAL"
                  href={directions}
                  target="BLANK"
                  variant="ghost"
                />
              </div>
            )}
          </section>

          <section>
            <h2 className="eyebrow mb-3 text-muted">{t.hours}</h2>
            {settings.hours.length === 0 ? (
              <p className="text-text-soft">{t.hoursFallback}</p>
            ) : (
              <dl className="flex flex-col gap-1.5 text-sm">
                {settings.hours.map((h) => (
                  <div
                    key={h.id}
                    className="flex justify-between border-b border-border py-1.5"
                  >
                    <dt className="text-muted">{h.label}</dt>
                    <dd className="text-text-soft">
                      {h.isClosed ? t.closed : `${h.opensAt} – ${h.closesAt}`}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        </div>

        {/* Map column */}
        <div>
          <h2 className="eyebrow mb-4 text-muted">{t.findUs}</h2>
          <div className="aspect-[4/3] w-full overflow-hidden border border-border bg-surface">
            {mapEmbed ? (
              <iframe
                src={mapEmbed}
                title={t.mapTitle}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full w-full"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                <p className="text-sm text-text-soft">{settings.addressLine}</p>
                {directions && (
                  <CtaLink
                    label={t.openInMaps}
                    type="EXTERNAL"
                    href={directions}
                    target="BLANK"
                    variant="underline"
                  />
                )}
              </div>
            )}
          </div>
          {mapEmbed && directions && (
            <div className="mt-3">
              <CtaLink
                label={t.openInMaps}
                type="EXTERNAL"
                href={directions}
                target="BLANK"
                variant="underline"
              />
            </div>
          )}
        </div>
      </Container>

      {reservation.showMobileStickyCta && primary && (
        <div className="sticky bottom-0 z-30 border-t border-border bg-bg-deep/95 px-5 py-3 backdrop-blur md:hidden">
          <CtaLink
            label={`${t.callNow} · ${primary.displayNumber}`}
            type="PHONE"
            href={toTelHref(primary.internationalNumber)}
            variant="primary"
            className="w-full justify-center"
          />
        </div>
      )}
    </div>
  );
}
