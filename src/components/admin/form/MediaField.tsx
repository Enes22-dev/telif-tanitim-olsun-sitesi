"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";

export type MediaOption = {
  id: string;
  label: string;
  kind: "IMAGE" | "VIDEO";
  previewUrl: string | null;
  keys: string[];
};

/** basename of a pasted /uploads/… URL (or bare filename). */
function urlToKey(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  try {
    const path = s.startsWith("http") ? new URL(s).pathname : s;
    const name = path.split("/").filter(Boolean).pop() ?? "";
    return name || null;
  } catch {
    return null;
  }
}

const MediaCtx = createContext<MediaOption[]>([]);

export function MediaOptionsProvider({
  options,
  children,
}: {
  options: MediaOption[];
  children: ReactNode;
}) {
  return <MediaCtx.Provider value={options}>{children}</MediaCtx.Provider>;
}

/**
 * A media chooser bound to a hidden input named `name`. Lists thumbnails from
 * the media library; "Kaldır" clears the field. Never a dead control — if the
 * library is empty it links to the upload screen.
 */
export function MediaField({
  name,
  label,
  kind,
  defaultId,
  hint,
}: {
  name: string;
  label: string;
  kind: "IMAGE" | "VIDEO";
  defaultId?: string | null;
  hint?: string;
}) {
  const all = useContext(MediaCtx);
  const options = useMemo(
    () => all.filter((o) => o.kind === kind),
    [all, kind],
  );
  const [selected, setSelected] = useState<string>(defaultId ?? "");
  const [open, setOpen] = useState(false);
  const [urlValue, setUrlValue] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const current = options.find((o) => o.id === selected);

  function applyUrl() {
    const key = urlToKey(urlValue);
    if (!key) {
      setUrlError("Geçerli bir bağlantı girin.");
      return;
    }
    const match = options.find((o) => o.keys.some((k) => k === key));
    if (!match) {
      setUrlError(
        "Bu bağlantı kütüphanedeki bir dosyayla eşleşmedi. Önce Medya ekranından yükleyin.",
      );
      return;
    }
    setSelected(match.id);
    setUrlError(null);
    setUrlValue("");
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm text-muted">{label}</span>
      <input type="hidden" name={name} value={selected} />

      <div className="flex items-center gap-3">
        <div className="h-16 w-20 shrink-0 overflow-hidden border border-border bg-surface">
          {current?.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={current.previewUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[0.6rem] uppercase tracking-[0.12em] text-muted">
              {current ? current.kind : "yok"}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1 text-xs">
          <span className="text-text-soft">
            {current ? current.label : "Seçilmedi"}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="border border-border px-2 py-1 uppercase tracking-[0.12em] hover:border-border-strong"
            >
              {open ? "Kapat" : "Seç"}
            </button>
            {selected && (
              <button
                type="button"
                onClick={() => setSelected("")}
                className="border border-border px-2 py-1 uppercase tracking-[0.12em] text-red-400/80 hover:text-red-400"
              >
                Kaldır
              </button>
            )}
          </div>
        </div>
      </div>

      {open && (
        <div className="mt-2 border border-border p-3">
          <div className="mb-3 flex flex-col gap-1.5 border-b border-border pb-3">
            <label className="text-[0.65rem] uppercase tracking-[0.12em] text-muted">
              Bağlantı ile seç
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={urlValue}
                onChange={(e) => {
                  setUrlValue(e.target.value);
                  setUrlError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyUrl();
                  }
                }}
                placeholder="/uploads/… bağlantısını yapıştırın"
                className="min-w-0 flex-1 border border-border bg-surface px-2 py-1.5 text-xs text-text outline-none focus-visible:border-accent"
              />
              <button
                type="button"
                onClick={applyUrl}
                className="border border-border px-2.5 py-1.5 text-[0.65rem] uppercase tracking-[0.12em] hover:border-border-strong"
              >
                Uygula
              </button>
            </div>
            {urlError && <p className="text-[0.65rem] text-red-400">{urlError}</p>}
          </div>

          {options.length === 0 ? (
            <p className="text-xs text-muted">
              Kütüphanede {kind === "IMAGE" ? "görsel" : "video"} yok. Önce{" "}
              <Link
                href="/admin/medya"
                className="underline underline-offset-2 hover:text-text"
              >
                Medya
              </Link>{" "}
              ekranından yükleyin.
            </p>
          ) : (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {options.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(o.id);
                      setOpen(false);
                    }}
                    className={`block w-full overflow-hidden border text-left ${
                      o.id === selected
                        ? "border-accent"
                        : "border-border hover:border-border-strong"
                    }`}
                  >
                    <span className="block aspect-[4/3] bg-surface">
                      {o.previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={o.previewUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-[0.6rem] uppercase tracking-[0.12em] text-muted">
                          Video
                        </span>
                      )}
                    </span>
                    <span className="block truncate px-1.5 py-1 text-[0.65rem] text-text-soft">
                      {o.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {hint && <p className="text-xs text-muted/80">{hint}</p>}
    </div>
  );
}
