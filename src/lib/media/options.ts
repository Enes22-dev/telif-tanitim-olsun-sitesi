import "server-only";
import { prisma } from "@/lib/prisma";

export type MediaOption = {
  id: string;
  label: string;
  kind: "IMAGE" | "VIDEO";
  previewUrl: string | null;
  /** Every filename this asset answers to (original + renditions) — lets the
   *  picker resolve a pasted /uploads/… URL back to the asset. */
  keys: string[];
};

/** Catalogue for the media pickers in the content editors. */
export async function getMediaOptions(): Promise<MediaOption[]> {
  const rows = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
  });
  return rows.map((a) => {
    const variants = (a.variants as Record<string, string> | null) ?? null;
    return {
      id: a.id,
      label: a.title || a.originalFilename,
      kind: a.kind,
      previewUrl:
        a.kind === "IMAGE"
          ? `/uploads/${variants?.thumbnail ?? a.storageKey}`
          : variants?.poster
            ? `/uploads/${variants.poster}`
            : null,
      keys: [a.storageKey, ...Object.values(variants ?? {})],
    };
  });
}
