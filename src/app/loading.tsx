export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh items-center justify-center bg-bg"
    >
      <span className="sr-only">Yükleniyor…</span>
      <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
    </div>
  );
}
