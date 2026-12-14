"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GLOSSARY } from "@/lib/glossary";

export function InfoButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"simple" | "technical">("simple");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    searchRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY;
    return GLOSSARY.filter(
      (g) => g.term.toLowerCase().includes(q) || g.simple.toLowerCase().includes(q) || g.technical.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="fixed bottom-5 right-5 z-50 flex h-14 items-center gap-2 rounded-full bg-sky-brand px-5 text-sm font-black tracking-widest text-navy-950 shadow-xl shadow-sky-500/30 ring-4 ring-white transition hover:scale-105 hover:bg-sky-300 focus-visible:outline-none focus-visible:ring-navy-900"
      >
        <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-900 text-xs text-sky-brand">
          i
        </span>
        INFO
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-[60] flex justify-end" role="dialog" aria-modal="true" aria-label="Glosario INFO">
          <button
            type="button"
            aria-label="Cerrar glosario"
            className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="bg-navy-900 px-5 pb-4 pt-5 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-brand">INFO</p>
                  <h3 className="text-lg font-bold">Glosario para inversionistas</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full p-2 text-slate-300 hover:bg-white/10 hover:text-white"
                  aria-label="Cerrar"
                >
                  ✕
                </button>
              </div>
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar: EBITDA, VaR, dilución…"
                className="mt-4 w-full rounded-lg border-0 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-brand"
              />
              <div className="mt-3 inline-flex rounded-lg bg-white/10 p-1 text-xs font-semibold">
                {(["simple", "technical"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    aria-pressed={mode === m}
                    className={`rounded-md px-3 py-1 ${mode === m ? "bg-sky-brand text-navy-950" : "text-slate-300"}`}
                  >
                    {m === "simple" ? "Explicación simple" : "Explicación técnica"}
                  </button>
                ))}
              </div>
            </div>
            <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto px-5">
              {entries.map((g) => (
                <li key={g.term} className="py-4">
                  <p className="font-bold text-navy-900">{g.term}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {mode === "simple" ? g.simple : g.technical}
                  </p>
                </li>
              ))}
              {entries.length === 0 ? <li className="py-6 text-sm text-slate-500">Sin resultados.</li> : null}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
