import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { MediaUploader } from "./MediaUploader";
import { MediaCard, type MediaCardRow } from "./MediaCard";

export default async function AdminMedia() {
  await requireUser();

  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const rows: MediaCardRow[] = assets.map((a) => {
    const variants = (a.variants as Record<string, string> | null) ?? null;
    return {
      id: a.id,
      kind: a.kind,
      storageKey: a.storageKey,
      thumbKey: variants?.thumbnail ?? null,
      posterKey: variants?.poster ?? null,
      originalFilename: a.originalFilename,
      mimeType: a.mimeType,
      sizeBytes: a.sizeBytes,
      width: a.width,
      height: a.height,
      altText: a.altText ?? "",
      title: a.title ?? "",
      caption: a.caption ?? "",
    };
  });

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="eyebrow mb-2">Medya</p>
        <h1 className="text-3xl">Medya Kütüphanesi</h1>
        <p className="mt-2 max-w-xl text-sm text-text-soft">
          Fotoğraf ve videolar. Bir dosya sitede kullanılıyorsa silinmeden önce
          uyarılırsınız.
        </p>
      </div>

      <MediaUploader />

      <section>
        <h2 className="text-lg">Kütüphane ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Henüz dosya yok.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {rows.map((m) => (
              <MediaCard key={m.id} media={m} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
