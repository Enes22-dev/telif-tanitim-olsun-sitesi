"use client";

import { useEffect, useRef, useState } from "react";
import { mediaSrcSet, mediaUrl } from "@/lib/media/url";

type MediaLike = {
  storageKey: string;
  altText?: string | null;
  mimeType?: string | null;
  variants?: unknown;
} | null;

type HeroBackdropProps = {
  poster: MediaLike;
  desktopVideo: MediaLike;
  mobileVideo: MediaLike;
};

function variantsOf(m: MediaLike): Record<string, string> | null {
  return m && m.variants && typeof m.variants === "object"
    ? (m.variants as Record<string, string>)
    : null;
}

/** { src, type } for a video, preferring the transcoded mp4 rendition. */
function pickVideo(m: MediaLike): { src: string; type: string } | null {
  if (!m) return null;
  const v = variantsOf(m);
  if (v?.optimized) return { src: `/uploads/${v.optimized}`, type: "video/mp4" };
  return { src: `/uploads/${m.storageKey}`, type: m.mimeType ?? "" };
}

function videoPosterUrl(m: MediaLike): string | undefined {
  const v = variantsOf(m);
  return v?.poster ? `/uploads/${v.poster}` : undefined;
}

/**
 * Hero background.
 *
 * LCP is the poster image: it always renders first as a high-priority <img>
 * (optimised webp, responsive srcset). The video is atmosphere only — it uses
 * `preload="none"`, starts loading a beat after first paint, and fades in when
 * it can actually play. On reduced-motion or a Data-Saver / slow connection the
 * video is skipped entirely and only the poster shows.
 */
export function HeroBackdrop({
  poster,
  desktopVideo,
  mobileVideo,
}: HeroBackdropProps) {
  // Prefer the webp/mp4 "optimized" rendition; fall back to the original.
  const posterUrl =
    mediaUrl(poster, "optimized") ??
    videoPosterUrl(desktopVideo) ??
    videoPosterUrl(mobileVideo) ??
    undefined;
  const desktop = pickVideo(desktopVideo);
  const mobile = pickVideo(mobileVideo);
  const hasVideo = Boolean(desktop || mobile);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [loadVideo, setLoadVideo] = useState(false);

  useEffect(() => {
    if (!hasVideo) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const conn = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const stingyNetwork =
      conn?.saveData === true ||
      (conn?.effectiveType != null && /(^|-)2g$/.test(conn.effectiveType));

    if (reduceMotion || stingyNetwork) return;

    // Let the poster paint first, then start pulling the video.
    const start = () => setLoadVideo(true);
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    const id = w.requestIdleCallback
      ? w.requestIdleCallback(start, { timeout: 2000 })
      : window.setTimeout(start, 600);
    return () => {
      if (w.cancelIdleCallback && typeof id === "number") w.cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, [hasVideo]);

  useEffect(() => {
    if (!loadVideo) return;
    const el = videoRef.current;
    if (!el) return;
    el.load();
    const onPlaying = () => setVideoReady(true);
    el.addEventListener("playing", onPlaying, { once: true });
    void el.play().catch(() => {
      /* autoplay blocked — poster stays, that's fine */
    });
    return () => el.removeEventListener("playing", onPlaying);
  }, [loadVideo]);

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-bg-deep">
      {posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={posterUrl}
          srcSet={mediaSrcSet(poster) ?? undefined}
          sizes="100vw"
          alt={poster?.altText ?? ""}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,#2a211a_0%,#12100e_60%,#0c0a09_100%)]" />
      )}

      {hasVideo && (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
          muted
          loop
          playsInline
          preload="none"
          poster={posterUrl}
          aria-hidden
        >
          {loadVideo && mobile && (
            <source
              src={mobile.src}
              type={mobile.type || undefined}
              media="(max-width: 640px)"
            />
          )}
          {loadVideo && desktop && (
            <source src={desktop.src} type={desktop.type || undefined} />
          )}
        </video>
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-bg-deep/40 via-bg-deep/20 to-bg" />
    </div>
  );
}
