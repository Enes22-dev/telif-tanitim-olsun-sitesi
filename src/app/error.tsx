"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-bg px-6 text-center">
      <p className="eyebrow mb-6">Hata</p>
      <h1 className="text-[clamp(2rem,6vw,3.5rem)]">Bir sorun oluştu.</h1>
      <p className="mt-4 max-w-sm text-text-soft">
        Sayfayı yeniden yüklemeyi deneyin. Sorun sürerse lütfen bizi telefonla
        arayın.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-9 inline-flex items-center gap-2 border border-accent/60 px-6 py-3 text-[0.78rem] uppercase tracking-[0.18em] transition-colors hover:border-accent hover:bg-accent/10"
      >
        Tekrar Dene →
      </button>
    </main>
  );
}
