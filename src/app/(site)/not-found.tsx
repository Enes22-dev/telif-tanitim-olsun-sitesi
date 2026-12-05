import Link from "next/link";

// Rendered per request so the CSP nonce from the proxy reaches page scripts.
export const dynamic = "force-dynamic";

export default function SiteNotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow mb-6">404</p>
      <h1 className="text-[clamp(2rem,6vw,3.5rem)]">Bu sayfa bulunamadı.</h1>
      <p className="mt-4 max-w-sm text-text-soft">
        Aradığınız sayfa taşınmış veya hiç var olmamış olabilir.
      </p>
      <Link
        href="/"
        className="mt-9 inline-flex items-center gap-2 border border-accent/60 px-6 py-3 text-[0.78rem] uppercase tracking-[0.18em] transition-colors hover:border-accent hover:bg-accent/10"
      >
        Ana Sayfaya Dön →
      </Link>
    </main>
  );
}
