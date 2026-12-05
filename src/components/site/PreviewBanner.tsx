import { isPreview } from "@/lib/content";

/** Shown site-wide while an admin is previewing unpublished content. */
export async function PreviewBanner() {
  if (!(await isPreview())) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-[90] flex items-center justify-center gap-4 border-t border-accent/50 bg-bg-deep/95 px-4 py-2 text-xs text-text-soft backdrop-blur">
      <span className="uppercase tracking-[0.16em] text-accent-strong">
        Önizleme modu
      </span>
      <span>Taslak içerikler dahil gösteriliyor.</span>
      {/* Route handler (sets a cookie + redirects) — needs a real navigation. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a
        href="/api/preview-exit"
        className="border border-border px-2 py-1 uppercase tracking-[0.14em] hover:border-border-strong"
      >
        Çıkış
      </a>
    </div>
  );
}
