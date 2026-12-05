import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { SectionBackdrop } from "@/components/site/SectionBackdrop";
import { getBackgrounds, getLegalPage } from "@/lib/content";
import { getLocale } from "@/lib/i18n.server";
import { ui } from "@/lib/ui-strings";
import { LOCALE_META } from "@/lib/i18n";
import {
  LEGAL_SLUGS,
  LEGAL_TITLES,
  type LegalSlug,
} from "@/lib/legal";

/**
 * The five legal documents. Static routes (`/`, `/hakkimizda`, `/rezervasyon`)
 * take precedence over this dynamic segment. The page is rendered per request
 * (the language cookie), and `src/proxy.ts` 404s any path that is not one of the
 * five legal slugs before it reaches here; `notFound()` below is a backstop.
 */

function isLegalSlug(value: string): value is LegalSlug {
  return (LEGAL_SLUGS as readonly string[]).includes(value);
}

export async function generateMetadata(
  props: PageProps<"/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  if (!isLegalSlug(slug)) return {};
  const page = await getLegalPage(slug);
  return {
    title: page?.title ?? LEGAL_TITLES[slug],
    description: page?.subtitle || undefined,
    alternates: { canonical: `/${slug}` },
    robots: { index: true, follow: true },
  };
}

export default async function LegalPage(props: PageProps<"/[slug]">) {
  const { slug } = await props.params;
  if (!isLegalSlug(slug)) notFound();

  const [page, bg, locale] = await Promise.all([
    getLegalPage(slug),
    getBackgrounds(),
    getLocale(),
  ]);
  const t = ui(locale).legal;
  const title = page?.title ?? LEGAL_TITLES[slug];
  const dateLocale = LOCALE_META[locale].dir === "rtl" ? "ar" : locale;

  return (
    <SectionBackdrop media={bg.legal} fixed>
    <article>
      <Container size="narrow" className="pb-24 pt-[calc(var(--header-h)+5rem)]">
        <p className="eyebrow mb-5">{t.eyebrow}</p>
        <h1 className="text-[clamp(2rem,5vw,3.25rem)]">{title}</h1>
        {page?.subtitle && (
          <p className="mt-4 text-lg text-text-soft">{page.subtitle}</p>
        )}
        {page?.effectiveDate && (
          <p className="mt-3 text-xs uppercase tracking-[0.16em] text-muted">
            {t.effectiveDate}{" "}
            {/* unstable_cache round-trips its return value through JSON, so a
                cached read comes back with effectiveDate as an ISO string
                instead of a Date — normalize before formatting. */}
            {new Date(page.effectiveDate).toLocaleDateString(dateLocale, {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
        )}

        <div className="mt-10">
          {page?.bodyHtml ? (
            <div
              className="prose-editorial"
              dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
            />
          ) : (
            <p className="prose-editorial">{t.notPublished}</p>
          )}
        </div>
      </Container>
    </article>
    </SectionBackdrop>
  );
}
