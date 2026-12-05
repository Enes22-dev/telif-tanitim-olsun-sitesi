import Link from "next/link";
import { Container } from "@/components/ui/Container";
import type { LegalSlug } from "@/lib/legal";

type SocialLink = { platform: string; url: string };

type SiteFooterProps = {
  year: number;
  socials: SocialLink[];
  legal: { slug: LegalSlug; label: string }[];
  labels: { legalNav: string; rights: string };
  activeSlug?: string;
};

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="h-5 w-5"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function SiteFooter({
  year,
  socials,
  legal,
  labels,
  activeSlug,
}: SiteFooterProps) {
  const instagram = socials.find(
    (s) => s.platform.toLowerCase() === "instagram",
  );

  return (
    <footer className="mt-auto border-t border-border bg-bg-deep">
      <Container className="flex flex-col gap-8 py-12">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="font-display text-base leading-none tracking-[0.32em] text-text"
          >
            TELIF_TANITIM
          </Link>
          {instagram && (
            <a
              href={instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="text-muted transition-colors hover:text-text"
            >
              <InstagramIcon />
            </a>
          )}
        </div>

        <nav
          aria-label={labels.legalNav}
          className="flex flex-wrap gap-x-6 gap-y-2 text-[0.7rem] uppercase tracking-[0.14em]"
        >
          {legal.map(({ slug, label }) => {
            const active = slug === activeSlug;
            return (
              <Link
                key={slug}
                href={`/${slug}`}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-9 items-center transition-colors hover:text-text ${
                  active ? "text-accent-strong" : "text-muted"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <p className="border-t border-border pt-6 text-[0.68rem] text-muted">
          © {year} (Telif)-Tanıtım-Olsun-Sitesi. {labels.rights}
        </p>
      </Container>
    </footer>
  );
}
