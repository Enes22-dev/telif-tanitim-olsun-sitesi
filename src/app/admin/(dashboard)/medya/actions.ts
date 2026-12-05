"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertRole, AuthorizationError } from "@/lib/authz";
import { recordAudit } from "@/lib/audit";
import { stripHtml } from "@/lib/sanitize";
import { adminAction, UserFacingError } from "@/lib/admin/action";
import { deleteByIdSchema } from "@/lib/admin/schemas";
import { storeUpload, removeStored } from "@/lib/media/storage";
import { fetchRemoteMedia } from "@/lib/media/import-url";
import { findMediaUsage } from "@/lib/media/usage";
import type { ActionResult } from "@/lib/admin/action-types";

export async function uploadMedia(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (err) {
    if (err instanceof AuthorizationError)
      return { ok: false, error: "Bu işlem için yetkiniz yok." };
    throw err;
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Lütfen bir dosya seçin." };
  }

  const altText =
    stripHtml(String(formData.get("altText") ?? "")).slice(0, 300) || null;
  return persistUpload(file, altText, user);
}

/**
 * Import a media file from a remote URL into the library (same validation,
 * transcoding and renditions as a direct upload). SSRF-guarded.
 */
export async function importMediaFromUrl(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (err) {
    if (err instanceof AuthorizationError)
      return { ok: false, error: "Bu işlem için yetkiniz yok." };
    throw err;
  }

  const url = String(formData.get("url") ?? "").trim();
  if (!url) return { ok: false, error: "Bir bağlantı girin." };

  const altText =
    stripHtml(String(formData.get("altText") ?? "")).slice(0, 300) || null;

  let file: File;
  try {
    const fetched = await fetchRemoteMedia(url);
    file = new File([fetched.bytes], fetched.filename, {
      type: fetched.contentType,
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "İçe aktarma başarısız.",
    };
  }
  return persistUpload(file, altText, user);
}

async function persistUpload(
  file: File,
  altText: string | null,
  user: { id: string; email: string },
): Promise<ActionResult> {
  try {
    const stored = await storeUpload(file);
    const asset = await prisma.mediaAsset.create({
      data: {
        kind: stored.kind,
        storageKey: stored.storageKey,
        originalFilename: stored.originalFilename,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
        width: stored.width,
        height: stored.height,
        durationSeconds: stored.durationSeconds,
        variants: stored.variants ?? undefined,
        altText,
        createdById: user.id,
      },
    });
    await recordAudit({
      action: "media.uploaded",
      actorId: user.id,
      actorEmail: user.email,
      resource: "MediaAsset",
      resourceId: asset.id,
      metadata: { kind: asset.kind, bytes: asset.sizeBytes },
    });
    return { ok: true, message: `Yüklendi: ${asset.originalFilename}` };
  } catch (err) {
    const msg =
      err instanceof Error && err.message ? err.message : "Yükleme başarısız.";
    console.error("[media.upload]", err);
    await recordAudit({
      action: "media.uploaded",
      actorId: user.id,
      actorEmail: user.email,
      result: "FAILURE",
    });
    return { ok: false, error: msg };
  }
}

export const updateMediaMeta = adminAction({
  role: "EDITOR",
  schema: z.object({
    id: z.string().min(1),
    altText: z.string().trim().max(300),
    title: z.string().trim().max(160),
    caption: z.string().trim().max(300),
  }),
  action: "media.meta.updated",
  resource: "MediaAsset",
  handler: async (data) => {
    await prisma.mediaAsset.update({
      where: { id: data.id },
      data: {
        altText: stripHtml(data.altText) || null,
        title: stripHtml(data.title) || null,
        caption: stripHtml(data.caption) || null,
      },
    });
    return { message: "Bilgiler güncellendi.", resourceId: data.id };
  },
});

export const deleteMedia = adminAction({
  role: "EDITOR",
  schema: deleteByIdSchema,
  action: "media.deleted",
  resource: "MediaAsset",
  handler: async (data) => {
    const usage = await findMediaUsage(data.id);
    if (usage.length > 0) {
      throw new UserFacingError(
        `Bu dosya kullanımda: ${usage.join(", ")}. Önce ilgili yerlerden kaldırın.`,
      );
    }
    const asset = await prisma.mediaAsset.findUnique({ where: { id: data.id } });
    if (!asset) return { message: "Dosya zaten yok." };

    await prisma.mediaAsset.delete({ where: { id: data.id } });
    await removeStored(
      asset.storageKey,
      (asset.variants as Record<string, string> | null) ?? null,
    );
    return { message: "Dosya silindi.", resourceId: data.id };
  },
});
