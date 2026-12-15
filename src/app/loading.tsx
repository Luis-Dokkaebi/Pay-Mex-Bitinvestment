export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <div className="h-8 w-64 animate-pulse rounded bg-navy-800" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded bg-navy-800" />
      <div className="grid gap-3 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-lg bg-navy-850" />)}</div>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
