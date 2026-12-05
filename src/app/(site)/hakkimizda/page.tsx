import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { CtaLink } from "@/components/ui/CtaLink";
import { RevealSection } from "@/components/site/RevealSection";
import { MediaImage } from "@/components/site/MediaImage";
import { SectionBackdrop } from "@/components/site/SectionBackdrop";
import { getAboutPage, getBackgrounds, getSiteSettings } from "@/lib/content";
import { getLocale } from "@/lib/i18n.server";
import { ui } from "@/lib/ui-strings";

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAboutPage();
  return {
    title: about.title,
    description: about.subtitle || undefined,
    alternates: { canonical: "/hakkimizda" },
  };
}

export default async function AboutPage() {
  const [about, settings, bg, locale] = await Promise.all([
    getAboutPage(),
    getSiteSettings(),
    getBackgrounds(),
    getLocale(),
  ]);
  const t = ui(locale);

  return (
    <SectionBackdrop media={bg.about} fixed>
    <article>
      <Container className="pb-16 pt-[calc(var(--header-h)+5rem)]">
        <p className="eyebrow mb-5">(Telif)-Tanıtım-Olsun-Sitesi</p>
        <h1 className="max-w-3xl text-[clamp(2.4rem,6vw,4.25rem)]">
          {about.title}
        </h1>
        {about.subtitle && (
          <p className="mt-5 max-w-xl text-lg text-text-soft">
            {about.subtitle}
          </p>
        )}
        {about.introHtml && (
          <div
            className="prose-editorial mt-8"
            dangerouslySetInnerHTML={{ __html: about.introHtml }}
          />
        )}
      </Container>

      {about.sections.map((section) => {
        const imageLeft = section.alignment === "IMAGE_LEFT";
        return (
          <RevealSection key={section.id}>
            <Container className="grid items-center gap-10 py-16 md:grid-cols-2 md:gap-16">
              <div className={imageLeft ? "md:order-2" : ""}>
                {section.title && (
                  <h2 className="text-[clamp(1.6rem,3.5vw,2.4rem)]">
                    {section.title}
                  </h2>
                )}
                {section.bodyHtml && (
                  <div
                    className="prose-editorial mt-4"
                    dangerouslySetInnerHTML={{ __html: section.bodyHtml }}
                  />
                )}
              </div>
              <div
                className={`aspect-[4/5] w-full bg-surface ${
                  imageLeft ? "md:order-1" : ""
                }`}
              >
                <MediaImage
                  media={section.image}
                  alt={section.image?.altText ?? section.title}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="h-full w-full object-cover"
                />
              </div>
            </Container>
          </RevealSection>
        );
      })}

      <Container className="border-t border-border py-20">
        <div className="flex flex-wrap items-center gap-4">
          <CtaLink
            label={t.about.reserve}
            type="INTERNAL"
            href="/rezervasyon"
            variant="primary"
          />
          <CtaLink
            label={t.about.viewMenu}
            type="EXTERNAL"
            href={settings.externalMenuUrl}
            variant="underline"
          />
        </div>
      </Container>
    </article>
    </SectionBackdrop>
  );
}
