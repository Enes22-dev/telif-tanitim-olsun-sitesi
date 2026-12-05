import { mediaSrcSet, mediaUrl } from "@/lib/media/url";

type MediaLike =
  | {
      storageKey: string;
      variants?: unknown;
      altText?: string | null;
      width?: number | null;
      height?: number | null;
    }
  | null
  | undefined;

/**
 * Responsive <img> for admin-uploaded images: webp `srcset` across the stored
 * width renditions, with the "optimized" rendition as the fallback `src`.
 * Renders nothing when there is no media.
 */
export function MediaImage({
  media,
  alt,
  sizes,
  className,
  priority = false,
}: {
  media: MediaLike;
  alt?: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const src = mediaUrl(media, "optimized");
  if (!media || !src) return null;
  const srcSet = mediaSrcSet(media) ?? undefined;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt ?? media.altText ?? ""}
      width={media.width ?? undefined}
      height={media.height ?? undefined}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      className={className}
    />
  );
}
