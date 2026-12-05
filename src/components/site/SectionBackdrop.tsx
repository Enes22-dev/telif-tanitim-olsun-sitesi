import type { ReactNode } from "react";
import { mediaUrl } from "@/lib/media/url";

type Media = { storageKey: string; variants?: unknown } | null | undefined;

/**
 * Wraps a page section with an optional background image plus a dark wash so
 * text stays readable. Always paints an opaque base (`--color-bg`), so the
 * wrapped content should not set its own background.
 */
export function SectionBackdrop({
  media,
  children,
  className = "",
  fixed = false,
}: {
  media: Media;
  children: ReactNode;
  className?: string;
  /**
   * When true, one image is pinned to the viewport and the whole wrapper
   * scrolls over it — use it to give a long page a single continuous
   * background instead of the image re-covering each section.
   */
  fixed?: boolean;
}) {
  const url = mediaUrl(media, "optimized");
  return (
    <div className={`relative isolate bg-bg ${className}`}>
      {url && (
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 -z-10 bg-cover bg-center bg-no-repeat ${
            fixed ? "bg-fixed" : ""
          }`}
          style={{ backgroundImage: `url(${url})` }}
        >
          <div className="absolute inset-0 bg-bg/90" />
        </div>
      )}
      {children}
    </div>
  );
}
