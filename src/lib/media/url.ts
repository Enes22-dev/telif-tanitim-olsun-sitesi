type MediaLike = {
  storageKey: string;
  variants?: unknown;
} | null | undefined;

function asVariants(media: MediaLike): Record<string, string> | null {
  return media && media.variants && typeof media.variants === "object"
    ? (media.variants as Record<string, string>)
    : null;
}

/**
 * Public URL for a media asset. Prefers the named rendition (e.g. the webp
 * "optimized" version for images) and falls back to the original.
 */
export function mediaUrl(
  media: MediaLike,
  rendition?: "optimized" | "thumbnail",
): string | null {
  if (!media) return null;
  const variants = asVariants(media);
  const key = (rendition && variants?.[rendition]) || media.storageKey;
  return `/uploads/${key}`;
}

/** `srcset` string from the responsive width renditions, or null if none. */
export function mediaSrcSet(media: MediaLike): string | null {
  const variants = asVariants(media);
  if (!variants) return null;
  const entries = Object.entries(variants)
    .filter(([k]) => /^w\d+$/.test(k))
    .map(([k, v]) => [Number(k.slice(1)), v] as const)
    .sort((a, b) => a[0] - b[0]);
  if (entries.length === 0) return null;
  return entries.map(([w, v]) => `/uploads/${v} ${w}w`).join(", ");
}
