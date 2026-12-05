"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { idle, type ActionResult } from "@/lib/admin/action-types";
import { CollapsibleCard } from "@/components/admin/CollapsibleCard";
import { importMediaFromUrl, uploadMedia } from "./actions";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center border border-accent/60 px-6 py-2.5 text-[0.76rem] uppercase tracking-[0.16em] transition-colors hover:border-accent hover:bg-accent/10 disabled:opacity-50"
    >
      {pending ? "İşleniyor…" : label}
    </button>
  );
}

function Feedback({ state }: { state: ActionResult }) {
  if (state.ok && state.message)
    return (
      <p role="status" className="text-sm text-emerald-400">
        {state.message}
      </p>
    );
  if (!state.ok && state.error)
    return (
      <p role="alert" className="text-sm text-red-400">
        {state.error}
      </p>
    );
  return null;
}

export function MediaUploader() {
  const [uploadState, uploadAction] = useActionState(uploadMedia, idle);
  const [urlState, urlAction] = useActionState(importMediaFromUrl, idle);
  const fileKey = uploadState.ok ? uploadState.message : "file";
  const urlKey = urlState.ok ? urlState.message : "url";

  return (
    <CollapsibleCard
      title="Dosya Yükle"
      description="JPEG, PNG, WebP, AVIF (en fazla 12 MB) · MP4, WebM (en fazla 200 MB). Görseller responsive WebP’ye, videolar akışa uygun MP4’e dönüştürülür."
      storageKey="media-upload"
    >
      <form action={uploadAction} className="mt-2 flex flex-col gap-3">
        <input
          key={fileKey}
          type="file"
          name="file"
          required
          accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
          className="text-sm text-text-soft file:mr-3 file:border file:border-border file:bg-surface file:px-3 file:py-2 file:text-xs file:uppercase file:tracking-[0.14em] file:text-text"
        />
        <input
          type="text"
          name="altText"
          placeholder="Alternatif metin (erişilebilirlik / SEO)"
          maxLength={300}
          className="border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none focus-visible:border-accent"
        />
        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton label="Yükle" />
          <Feedback state={uploadState} />
        </div>
      </form>

      <form
        action={urlAction}
        className="mt-6 flex flex-col gap-3 border-t border-border pt-5"
      >
        <h3 className="text-sm uppercase tracking-[0.14em] text-muted">
          Bağlantıdan içe aktar
        </h3>
        <p className="text-xs text-muted">
          Bir görsel/video adresini yapıştırın; indirilir, doğrulanır ve
          kütüphaneye eklenir.
        </p>
        <input
          key={urlKey}
          type="url"
          name="url"
          required
          placeholder="https://…/gorsel.jpg"
          className="border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none focus-visible:border-accent"
        />
        <input
          type="text"
          name="altText"
          placeholder="Alternatif metin"
          maxLength={300}
          className="border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none focus-visible:border-accent"
        />
        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton label="İçe Aktar" />
          <Feedback state={urlState} />
        </div>
      </form>
    </CollapsibleCard>
  );
}
