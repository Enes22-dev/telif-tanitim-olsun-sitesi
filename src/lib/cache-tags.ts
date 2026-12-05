/** Cache tags for on-demand revalidation of public content. */
export const TAGS = {
  siteSettings: "site-settings",
  hero: "hero",
  homeSections: "home-sections",
  homeValues: "home-values",
  about: "about",
  reservation: "reservation-settings",
  ctas: "ctas",
  legal: "legal",
  backgrounds: "backgrounds",
} as const;

export type CacheTag = (typeof TAGS)[keyof typeof TAGS];
