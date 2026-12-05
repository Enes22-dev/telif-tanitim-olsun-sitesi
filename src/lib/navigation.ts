import type { CtaLinkProps } from "@/components/ui/CtaLink";
import type { UiStrings } from "@/lib/ui-strings";

/**
 * Final public navigation from the spec. No standalone "Rezervasyon" link —
 * the single reservation CTA is "REZERVASYON YAP". There is no /menu route;
 * "Menü" is an external link resolved at render time from SiteSettings.
 */
export type NavItem = Pick<CtaLinkProps, "label" | "type" | "href" | "target">;

export function buildPrimaryNav(
  externalMenuUrl: string,
  t: UiStrings,
): NavItem[] {
  return [
    { label: t.nav.home, type: "INTERNAL", href: "/" },
    { label: t.nav.about, type: "INTERNAL", href: "/hakkimizda" },
    {
      label: t.nav.menu,
      type: "EXTERNAL",
      href: externalMenuUrl,
      target: "SELF",
    },
  ];
}

export function reservationCta(t: UiStrings): NavItem {
  return { label: t.nav.reserve, type: "INTERNAL", href: "/rezervasyon" };
}
