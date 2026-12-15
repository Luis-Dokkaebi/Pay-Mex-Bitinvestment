"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { NAV, SECONDARY_NAV } from "@/data/nav";
import { GATES, useApp } from "./providers";
import type { OperatingMode } from "@/lib/governance";

const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV ?? "development";

function ModeSelector() {
  const { mode, setMode } = useApp();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-1">
      <div role="radiogroup" aria-label="Modo operativo" className="flex overflow-hidden rounded border border-line text-[10px] font-semibold">
        {GATES.map((g) => (
          <button
            key={g.mode}
            role="radio"
            aria-checked={mode === g.mode}
            aria-disabled={!g.available}
            title={g.reason}
            onClick={() => {
              const ok = setMode(g.mode as OperatingMode);
              setMsg(ok ? null : `${g.mode}: ${g.reason}`);
            }}
            className={`px-2 py-1 transition ${mode === g.mode ? "bg-sky text-navy-950" : g.available ? "text-ink hover:bg-navy-800" : "cursor-not-allowed text-muted/50 line-through"}`}
          >
            {g.mode}
          </button>
        ))}
      </div>
      {msg && <p role="alert" className="max-w-xs text-[10px] text-warn">{msg}</p>}
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <nav aria-label="Navegación principal" className="space-y-0.5">
      {[...NAV, ...SECONDARY_NAV].map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={`flex items-center gap-2.5 rounded px-2.5 py-1.5 text-[13px] transition ${isActive(item.href) ? "bg-sky/10 text-sky" : "text-muted hover:bg-navy-800 hover:text-ink"}`}
        >
          <span className="num w-5 text-[10px] text-muted/70">{String(item.n).padStart(2, "0")}</span>
          <span className="truncate">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { mode, storageError } = useApp();
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr] lg:bg-[linear-gradient(to_right,var(--color-navy-900)_260px,transparent_260px)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-sky focus:px-3 focus:py-1 focus:text-navy-950">Saltar al contenido</a>

      <aside className="hidden border-r border-line bg-navy-900 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <Link href="/" className="flex items-center gap-2 border-b border-line px-4 py-4" aria-label="PAY MEX BTC — inicio">
          <Image src="/brand/paymex-wordmark-light.png" alt="PAYMEX BTC" width={200} height={28} priority className="h-auto w-[190px]" />
        </Link>
        <div className="flex-1 overflow-y-auto px-2 py-3"><NavLinks /></div>
        <div className="border-t border-line px-4 py-3 text-[10px] leading-relaxed text-muted">
          PAY MEX × BITINVESTMENT × KIILONOVA<br />Plataforma de investigación. No es banco, casa de bolsa, aseguradora, fondo regulado ni transmisor de dinero.
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <button className="absolute inset-0 bg-black/60" aria-label="Cerrar menú" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-line bg-navy-900">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <Image src="/brand/paymex-wordmark-light.png" alt="PAYMEX BTC" width={160} height={23} className="h-auto w-[150px]" />
              <button onClick={() => setOpen(false)} className="rounded px-2 py-1 text-muted hover:text-ink" aria-label="Cerrar menú">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto px-2 py-3"><NavLinks onNavigate={() => setOpen(false)} /></div>
          </div>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-line bg-navy-950/90 px-4 py-2.5 backdrop-blur">
          <button className="rounded border border-line px-2 py-1 text-sm text-ink lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menú" aria-expanded={open}>☰</button>
          <Link href="/" className="lg:hidden" aria-label="Inicio">
            <Image src="/brand/paymex-mark-light.png" alt="PAYMEX" width={22} height={30} className="h-7 w-auto" />
          </Link>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-muted">
            <span className="rounded border border-line px-1.5 py-0.5">env: {APP_ENV}</span>
            <span className="hidden sm:inline">Datos: {mode === "DEMO" ? "DEMO / SIMULATED" : mode}</span>
          </div>
          <div className="ml-auto"><ModeSelector /></div>
        </header>
        {storageError && <div role="alert" className="border-b border-warn/40 bg-warn/10 px-4 py-1.5 text-xs text-warn">{storageError}</div>}
        <main id="main" className="grid-bg mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8">{children}</main>
        <footer className="border-t border-line px-4 py-5 text-[11px] leading-relaxed text-muted md:px-8">
          <p>Referencia metodológica pública a la investigación cuantitativa sistemática asociada a Renaissance Technologies y Jim Simons. Sin afiliación, sin réplica del Medallion Fund, sin acceso a algoritmos, datos, código, personal ni estrategias privadas. No se prometen alpha, rendimientos ni resultados.</p>
          <p className="mt-1">Las 20 ventures son unidades propuestas, no empresas constituidas. Toda cifra de ejemplo es DEMO / SIMULATED. Ninguna acción ejecuta pagos, órdenes, coberturas ni cambios productivos.</p>
        </footer>
      </div>
    </div>
  );
}
