import { env } from "@/lib/env";
import { getSiteSettings } from "@/lib/content";

const SCHEMA_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/** Best-effort split of "Street…, 34345 Beşiktaş/İstanbul" into schema fields. */
function parseAddress(line: string) {
  const parts = line.split(",").map((p) => p.trim());
  const tail = parts.length > 1 ? parts[parts.length - 1]! : "";
  const postalCode = tail.match(/\b\d{5}\b/)?.[0] ?? "";
  const rest = tail.replace(/\b\d{5}\b/, "").trim(); // "Beşiktaş/İstanbul"
  const [district, city] = rest.split("/").map((p) => p.trim());
  return {
    streetAddress: (parts.length > 1 ? parts.slice(0, -1) : parts).join(", "),
    postalCode,
    addressLocality: district || city || "İstanbul",
    addressRegion: city || undefined,
  };
}

/**
 * Restaurant / LocalBusiness JSON-LD, built from the same admin-managed data as
 * the visible pages. Rendered once, site-wide, from the (site) layout.
 */
export async function StructuredData() {
  const s = await getSiteSettings();
  const site = env.NEXT_PUBLIC_SITE_URL;
  const addr = parseAddress(s.addressLine);

  const openingHours = s.hours
    .filter((h) => !h.isClosed)
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${SCHEMA_DAYS[h.dayOfWeek] ?? "Monday"}`,
      opens: h.opensAt,
      closes: h.closesAt,
    }));

  const sameAs = s.socials.map((soc) => soc.url).filter(Boolean);

  const data = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: s.siteName,
    url: site,
    ...(s.seoDescription ? { description: s.seoDescription } : {}),
    ...(s.logoMedia
      ? { logo: `${site}/uploads/${s.logoMedia.storageKey}` }
      : {}),
    ...(s.ogImage ? { image: `${site}/uploads/${s.ogImage.storageKey}` } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: addr.streetAddress,
      addressLocality: addr.addressLocality,
      ...(addr.addressRegion ? { addressRegion: addr.addressRegion } : {}),
      ...(addr.postalCode ? { postalCode: addr.postalCode } : {}),
      addressCountry: "TR",
    },
    ...(s.phones[0]
      ? { telephone: s.phones[0].internationalNumber }
      : {}),
    servesCuisine: "Lounge",
    acceptsReservations: `${site}/rezervasyon`,
    hasMenu: s.externalMenuUrl,
    ...(openingHours.length ? { openingHoursSpecification: openingHours } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };

  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here (no user HTML); escape "<" defensively.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
