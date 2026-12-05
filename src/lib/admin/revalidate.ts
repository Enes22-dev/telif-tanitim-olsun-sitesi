import "server-only";
import { revalidateTag } from "next/cache";
import { TAGS } from "@/lib/cache-tags";

/**
 * Invalidate the cached content readers after an admin edit. Tag-based, so the
 * change is live on the next request with no redeploy and no ISR delay.
 *
 * Scopes are intentionally a little broad (e.g. "reservation" also busts site
 * settings, which the reservation page reads) so a caller can't under-revalidate.
 */
type Scope = "all" | "home" | "about" | "reservation" | "settings" | "legal";

const SCOPE_TAGS: Record<Scope, readonly string[]> = {
  home: [
    TAGS.hero,
    TAGS.homeSections,
    TAGS.homeValues,
    TAGS.siteSettings,
    TAGS.backgrounds,
  ],
  about: [TAGS.about, TAGS.backgrounds],
  reservation: [TAGS.reservation, TAGS.siteSettings],
  settings: Object.values(TAGS),
  legal: [TAGS.legal, TAGS.backgrounds],
  all: Object.values(TAGS),
};

export function revalidatePublic(scope: Scope): void {
  // expire: 0 → the next request after an edit does a blocking revalidate, so
  // the admin sees their change on the site immediately (no stale window).
  for (const tag of SCOPE_TAGS[scope]) revalidateTag(tag, { expire: 0 });
}
