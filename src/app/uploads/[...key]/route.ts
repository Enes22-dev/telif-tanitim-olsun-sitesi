import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import type { NextRequest } from "next/server";
import { UPLOADS_DIR } from "@/lib/media/storage";

export const runtime = "nodejs";

const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function toWeb(nodeStream: NodeJS.ReadableStream): ReadableStream<Uint8Array> {
  return Readable.toWeb(
    nodeStream as Readable,
  ) as unknown as ReadableStream<Uint8Array>;
}

/**
 * Serves uploaded media from UPLOADS_DIR with immutable caching and HTTP Range
 * support (so video seeking works). This is the fallback path; in production
 * nginx serves `/uploads/` straight from disk and never hits this handler.
 * The key is confined to UPLOADS_DIR to block path traversal.
 */
export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ key: string[] }> },
) {
  const { key } = await ctx.params;
  const abs = path.resolve(UPLOADS_DIR, key.join("/"));
  const root = path.resolve(UPLOADS_DIR);
  if (abs !== root && !abs.startsWith(root + path.sep)) {
    return new Response("Not found", { status: 404 });
  }

  let size: number;
  let mtimeMs: number;
  try {
    const s = await stat(abs);
    if (!s.isFile()) return new Response("Not found", { status: 404 });
    size = s.size;
    mtimeMs = s.mtimeMs;
  } catch {
    return new Response("Not found", { status: 404 });
  }

  const known = CONTENT_TYPES[path.extname(abs).toLowerCase()];
  const contentType = known ?? "application/octet-stream";
  const baseHeaders: Record<string, string> = {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=31536000, immutable",
    "Last-Modified": new Date(mtimeMs).toUTCString(),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    // Never let a stored file execute as a document.
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Content-Disposition": known ? "inline" : "attachment",
    "Accept-Ranges": "bytes",
  };

  const range = req.headers.get("range");
  const m = range?.match(/^bytes=(\d*)-(\d*)$/);
  if (m) {
    const start = m[1] ? Number(m[1]) : 0;
    const end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (Number.isNaN(start) || start > end || start >= size) {
      return new Response("Range Not Satisfiable", {
        status: 416,
        headers: { "Content-Range": `bytes */${size}` },
      });
    }
    return new Response(toWeb(createReadStream(abs, { start, end })), {
      status: 206,
      headers: {
        ...baseHeaders,
        "Content-Range": `bytes ${start}-${end}/${size}`,
        "Content-Length": String(end - start + 1),
      },
    });
  }

  return new Response(toWeb(createReadStream(abs)), {
    headers: { ...baseHeaders, "Content-Length": String(size) },
  });
}
