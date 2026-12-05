"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { idle, type ActionResult } from "@/lib/admin/action-types";
import { deleteMedia, updateMediaMeta } from "./actions";

export type MediaCardRow = {
  id: string;
  kind: "IMAGE" | "VIDEO";
  storageKey: string;
  thumbKey: string | null;
  posterKey: string | null;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string;
  title: string;
  caption: string;
};

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function CopyUrl({ url }: { url: string }) {
  const [done, setDone] = useState(false);
  const full =
    typeof window !== "undefined" ? window.location.origin + url : url;
  return (
    <div className="flex items-center gap-1.5">
      <input
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
        className="min-w-0 flex-1 border border-border bg-surface px-1.5 py-1 text-[0.62rem] text-text-soft outline-none"
      />
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(full);
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          } catch {
            /* clipboard blocked — the field is still selectable */
          }
        }}
        className="shrink-0 border border-border px-1.5 py-1 text-[0.62rem] uppercase tracking-[0.1em] hover:border-border-strong"
      >
        {done ? "✓" : "Kopyala"}
      </button>
    </div>
  );
}

function Feedback({ state }: { state: ActionResult }) {
  if (state.ok && state.message)
    return <p className="text-xs text-emerald-400">{state.message}</p>;
  if (!state.ok && state.error)
    return <p className="text-xs text-red-400">{state.error}</p>;
  return null;
}

function Btn({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] hover:border-border-strong disabled:opacity-50"
    >
      {pending ? "…" : label}
    </button>
  );
}

export function MediaCard({ media }: { media: MediaCardRow }) {
  const [open, setOpen] = useState(false);
  const [editState, editAction] = useActionState(updateMediaMeta, idle);
  const [delState, delAction] = useActionState(deleteMedia, idle);

  const preview =
    media.kind === "IMAGE"
      ? `/uploads/${media.thumbKey ?? media.storageKey}`
      : media.posterKey
        ? `/uploads/${media.posterKey}`
        : null;

  return (
    <li className="flex flex-col border border-border">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt={media.altText || media.originalFilename}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.16em] text-muted">
            Video
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="truncate text-xs text-text-soft" title={media.originalFilename}>
          {media.originalFilename}
        </p>
        <p className="text-[0.68rem] text-muted">
          {media.mimeType.split("/")[1]?.toUpperCase()} · {fmtSize(media.sizeBytes)}
          {media.width ? ` · ${media.width}×${media.height}` : ""}
        </p>

        {!media.altText && media.kind === "IMAGE" && (
          <p className="text-[0.68rem] text-amber-400/80">Alt metin yok</p>
        )}

        <CopyUrl url={`/uploads/${media.storageKey}`} />

        <div className="mt-auto flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="text-[0.68rem] uppercase tracking-[0.14em] text-text-soft hover:text-text"
          >
            {open ? "Kapat" : "Düzenle"}
          </button>
          <form action={delAction}>
            <input type="hidden" name="id" value={media.id} />
            <button
              type="submit"
              className="text-[0.68rem] uppercase tracking-[0.14em] text-red-400/70 hover:text-red-400"
            >
              Sil
            </button>
          </form>
        </div>
        <Feedback state={delState} />

        {open && (
          <form action={editAction} className="mt-2 flex flex-col gap-2 border-t border-border pt-2">
            <input type="hidden" name="id" value={media.id} />
            <input
              name="altText"
              defaultValue={media.altText}
              placeholder="Alt metin"
              maxLength={300}
              className="border border-border bg-surface px-2 py-1.5 text-xs text-text outline-none focus-visible:border-accent"
            />
            <input
              name="title"
              defaultValue={media.title}
              placeholder="Başlık"
              maxLength={160}
              className="border border-border bg-surface px-2 py-1.5 text-xs text-text outline-none focus-visible:border-accent"
            />
            <input
              name="caption"
              defaultValue={media.caption}
              placeholder="Açıklama"
              maxLength={300}
              className="border border-border bg-surface px-2 py-1.5 text-xs text-text outline-none focus-visible:border-accent"
            />
            <div className="flex items-center gap-2">
              <Btn label="Kaydet" />
              <Feedback state={editState} />
            </div>
          </form>
        )}
      </div>
    </li>
  );
}
