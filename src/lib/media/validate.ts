import "server-only";

export type MediaKind = "IMAGE" | "VIDEO";

type Spec = {
  kind: MediaKind;
  ext: string;
  maxBytes: number;
  /** Leading bytes that must be present for the type to be accepted. */
  magic: number[][];
};

const MB = 1024 * 1024;

// image/webp and image/avif live inside a RIFF/ISO box; we check the container.
const RIFF = [0x52, 0x49, 0x46, 0x46]; // "RIFF"
const FTYP_AT_4 = [0x66, 0x74, 0x79, 0x70]; // "ftyp" at offset 4

export const MEDIA_SPECS: Record<string, Spec> = {
  "image/jpeg": {
    kind: "IMAGE",
    ext: "jpg",
    maxBytes: 12 * MB,
    magic: [[0xff, 0xd8, 0xff]],
  },
  "image/png": {
    kind: "IMAGE",
    ext: "png",
    maxBytes: 12 * MB,
    magic: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  },
  "image/webp": {
    kind: "IMAGE",
    ext: "webp",
    maxBytes: 12 * MB,
    magic: [RIFF],
  },
  "image/avif": {
    kind: "IMAGE",
    ext: "avif",
    maxBytes: 12 * MB,
    magic: [[0, 0, 0]], // size box; real check is "ftyp" at offset 4 (below)
  },
  "video/mp4": {
    kind: "VIDEO",
    ext: "mp4",
    maxBytes: 200 * MB,
    magic: [[0, 0, 0]],
  },
  "video/webm": {
    kind: "VIDEO",
    ext: "webm",
    maxBytes: 200 * MB,
    magic: [[0x1a, 0x45, 0xdf, 0xa3]],
  },
};

export type ValidationError = { message: string };

function startsWith(buf: Uint8Array, sig: number[], offset = 0): boolean {
  if (buf.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (buf[offset + i] !== sig[i]) return false;
  }
  return true;
}

export function validateUpload(
  mimeType: string,
  sizeBytes: number,
  head: Uint8Array,
): { ok: true; kind: MediaKind; ext: string } | { ok: false; error: string } {
  const spec = MEDIA_SPECS[mimeType];
  if (!spec) {
    return {
      ok: false,
      error:
        "Desteklenmeyen dosya türü. İzin verilenler: JPEG, PNG, WebP, AVIF, MP4, WebM.",
    };
  }
  if (sizeBytes <= 0) return { ok: false, error: "Dosya boş görünüyor." };
  if (sizeBytes > spec.maxBytes) {
    return {
      ok: false,
      error: `Dosya çok büyük (en fazla ${Math.round(spec.maxBytes / MB)} MB).`,
    };
  }

  const magicOk =
    spec.magic.some((sig) => startsWith(head, sig)) ||
    // mp4/avif: ISO base-media file — "ftyp" box at offset 4
    ((mimeType === "video/mp4" || mimeType === "image/avif") &&
      startsWith(head, FTYP_AT_4, 4));

  if (!magicOk) {
    return {
      ok: false,
      error: "Dosya içeriği belirtilen türle uyuşmuyor.",
    };
  }

  return { ok: true, kind: spec.kind, ext: spec.ext };
}
