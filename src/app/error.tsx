"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-lg rounded-lg border border-bad/40 bg-bad/5 p-6 text-center">
      <h1 className="text-lg font-semibold text-ink">Ocurrió un error en este módulo</h1>
      <p className="mt-2 text-sm text-muted">El cálculo o la vista no pudo completarse. No se ejecutó ninguna acción externa.</p>
      {error.digest && <p className="num mt-2 text-[11px] text-muted">Ref: {error.digest}</p>}
      <button onClick={reset} className="mt-4 rounded bg-sky px-3 py-1.5 text-xs font-semibold text-navy-950">Reintentar</button>
    </div>
  );
}
