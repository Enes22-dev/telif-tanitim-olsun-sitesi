import { MediaImage } from "@/components/site/MediaImage";

type Media = {
  storageKey: string;
  altText?: string | null;
  mimeType?: string | null;
  variants?: unknown;
} | null;

function variantsOf(m: Media): Record<string, string> | null {
  return m && m.variants && typeof m.variants === "object"
    ? (m.variants as Record<string, string>)
    : null;
}

/**
 * The media slot in a content section: an atmosphere video if one is set
 * (transcoded mp4, muted/looping, poster frame), otherwise the image.
 */
export function SectionMedia({
  video,
  image,
  alt,
  sizes,
}: {
  video: Media;
  image: Media;
  alt: string;
  sizes: string;
}) {
  if (video) {
    const v = variantsOf(video);
    const src = v?.optimized
      ? `/uploads/${v.optimized}`
      : `/uploads/${video.storageKey}`;
    const poster = v?.poster ? `/uploads/${v.poster}` : undefined;
    return (
      <video
        className="h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
      >
        <source src={src} type={v?.optimized ? "video/mp4" : video.mimeType ?? undefined} />
      </video>
    );
  }
  return (
    <MediaImage
      media={image}
      alt={alt}
      sizes={sizes}
      className="h-full w-full object-cover"
    />
  );
}
