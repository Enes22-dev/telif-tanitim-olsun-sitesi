import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { validateUpload, type MediaKind } from "@/lib/media/validate";
import { transcodeVideo } from "@/lib/media/video";

/**
 * Where uploads live on disk. Outside `public/` on purpose: `next build` would
 * otherwise copy the whole tree into the output, and `next start` only serves
 * `public/` files that existed at build time. Served by app/uploads/[...key],
 * or straight from disk by nginx in production.
 */
export const UPLOADS_DIR =
  process.env.UPLOADS_DIR ||
  path.join(/* turbopackIgnore: true */ process.cwd(), "uploads");
const HEAD_BYTES = 32;
const RESPONSIVE_WIDTHS = [480, 768, 1200, 1600, 2000];
// Reject decompression bombs early: cap decoded pixels (~64 MP ≈ 8000×8000).
const MAX_INPUT_PIXELS = 64_000_000;
const sharpOpts = { limitInputPixels: MAX_INPUT_PIXELS, failOn: "error" } as const;

export type StoredMedia = {
  kind: MediaKind;
  storageKey: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  variants: Record<string, string> | null;
};

function safeKey(ext: string): string {
  // 16 random bytes -> hex. Never derived from the user filename.
  return `${Date.now().toString(36)}-${randomBytes(16).toString("hex")}.${ext}`;
}

function sanitizeOriginalName(name: string): string {
  return (name || "dosya")
    .replace(/[^\p{L}\p{N}._ -]/gu, "")
    .slice(0, 120) || "dosya";
}

/**
 * Validate and persist an uploaded file under public/uploads with a
 * server-generated name. Images get responsive webp renditions + a thumbnail;
 * videos are transcoded to a streaming mp4 (+faststart) with a poster frame
 * when ffmpeg is available, otherwise stored as-is. Throws a user-safe Error
 * on rejection.
 */
export async function storeUpload(file: File): Promise<StoredMedia> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const head = bytes.subarray(0, HEAD_BYTES);

  const check = validateUpload(file.type, bytes.byteLength, head);
  if (!check.ok) throw new Error(check.error);

  await mkdir(UPLOADS_DIR, { recursive: true });

  const key = safeKey(check.ext);
  const abs = path.join(UPLOADS_DIR, key);
  await writeFile(abs, bytes);

  // Reject decompression bombs before any pixel processing.
  if (check.kind === "IMAGE") {
    try {
      const probe = await sharp(abs, sharpOpts).metadata();
      const pixels = (probe.width ?? 0) * (probe.height ?? 0);
      if (pixels > MAX_INPUT_PIXELS || (probe.pages ?? 1) > 200) {
        await unlink(abs).catch(() => {});
        throw new Error("Görsel çözünürlüğü çok yüksek.");
      }
    } catch (err) {
      await unlink(abs).catch(() => {});
      throw err instanceof Error && err.message.includes("çözünürlük")
        ? err
        : new Error("Görsel okunamadı.");
    }
  }

  const base: StoredMedia = {
    kind: check.kind,
    storageKey: key,
    originalFilename: sanitizeOriginalName(file.name),
    mimeType: file.type,
    sizeBytes: bytes.byteLength,
    width: null,
    height: null,
    durationSeconds: null,
    variants: null,
  };

  if (check.kind === "VIDEO") {
    const stem = key.replace(/\.[^.]+$/, "");
    const rendered = await transcodeVideo(abs, UPLOADS_DIR, stem);
    if (rendered) {
      base.width = rendered.width;
      base.height = rendered.height;
      base.durationSeconds = rendered.durationSeconds;
      base.variants = {
        optimized: rendered.optimized,
        poster: rendered.poster,
      };
    }
    return base;
  }

  try {
    const meta = await sharp(abs, sharpOpts).metadata();
    base.width = meta.width ?? null;
    base.height = meta.height ?? null;

    const stem = key.replace(/\.[^.]+$/, "");
    const srcW = meta.width ?? 4000;
    const variants: Record<string, string> = {};

    // Responsive widths, capped at the source width. The largest is also the
    // "optimized" key used as the plain <img src> fallback.
    const widths = RESPONSIVE_WIDTHS.filter((w) => w <= srcW);
    if (widths.length === 0) widths.push(Math.min(srcW, RESPONSIVE_WIDTHS[0]!));

    for (const w of widths) {
      const vKey = `${stem}.w${w}.webp`;
      await sharp(abs, sharpOpts)
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(path.join(UPLOADS_DIR, vKey));
      variants[`w${w}`] = vKey;
    }
    variants.optimized = variants[`w${widths[widths.length - 1]}`]!;

    const thumbKey = `${stem}.thumb.webp`;
    await sharp(abs, sharpOpts)
      .rotate()
      .resize({ width: 480, height: 600, fit: "cover" })
      .webp({ quality: 70 })
      .toFile(path.join(UPLOADS_DIR, thumbKey));
    variants.thumbnail = thumbKey;

    base.variants = variants;
  } catch (err) {
    // Keep the original; renditions are best-effort.
    console.error("[media] image processing failed", err);
  }

  return base;
}

/** Remove a stored file and its renditions from disk. Never throws. */
export async function removeStored(
  storageKey: string,
  variants: Record<string, string> | null,
): Promise<void> {
  const keys = [storageKey, ...Object.values(variants ?? {})];
  await Promise.all(
    keys.map(async (k) => {
      try {
        await unlink(path.join(UPLOADS_DIR, path.basename(k)));
      } catch {
        /* already gone */
      }
    }),
  );
}
