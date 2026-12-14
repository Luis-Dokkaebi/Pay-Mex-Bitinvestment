"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EvidenceBadge } from "@/components/ui";
import { SLIDES } from "@/lib/pitch";

export function PitchDeck() {
  const [idx, setIdx] = useState(0);
  const total = SLIDES.length;
  const go = useCallback((d: number) => setIdx((i) => Math.min(total - 1, Math.max(0, i + d))), [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") go(1);
      if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const s = SLIDES[idx];

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-navy-900 text-white">
      <div className="grid-bg absolute inset-0" aria-hidden />
      <div className="absolute -left-32 bottom-0 h-[28rem] w-[28rem] rounded-full bg-sky-brand/15 blur-3xl" aria-hidden />

      <header className="relative flex items-center justify-between px-5 py-4 sm:px-10">
        <Link href="/" aria-label="Volver a la plataforma">
          <Image src="/brand/paymex-wordmark-white.png" alt="PAYMEX BTC" width={1416} height={214} className="h-6 w-auto" priority />
        </Link>
        <p className="text-xs font-semibold tabular-nums text-slate-400">
          {String(idx + 1).padStart(2, "0")} / {total}
        </p>
      </header>

      <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 py-8 sm:px-10" aria-live="polite">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-brand">
            {idx + 1}. {s.kicker}
          </p>
          <EvidenceBadge kind={s.evidence} />
        </div>
        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">{s.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-200 sm:text-2xl">{s.headline}</p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {s.points.map((p) => (
            <li key={p} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-200 sm:text-base">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-brand" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
        {s.link ? (
          <Link href={s.link.href} className="mt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-sky-brand hover:underline">
            {s.link.label} →
          </Link>
        ) : null}
        {idx === 0 ? (
          <div className="mt-10 w-24 opacity-90">
            <Image src="/brand/paymex-icon-white.png" alt="" width={372} height={496} className="h-auto w-full" />
          </div>
        ) : null}
      </main>

      <footer className="relative flex items-center justify-between gap-4 px-5 pb-24 pt-4 sm:px-10 sm:pb-8">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={idx === 0}
          className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold transition hover:bg-white/10 disabled:opacity-30"
        >
          ← Anterior
        </button>
        <div className="flex gap-1.5" role="tablist" aria-label="Diapositivas">
          {SLIDES.map((sl, i) => (
            <button
              key={sl.kicker}
              type="button"
              role="tab"
              aria-selected={i === idx}
              aria-label={`Diapositiva ${i + 1}: ${sl.kicker}`}
              onClick={() => setIdx(i)}
              className={`h-2 rounded-full transition-all ${i === idx ? "w-6 bg-sky-brand" : "w-2 bg-white/30 hover:bg-white/60"}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={idx === total - 1}
          className="rounded-full bg-sky-brand px-4 py-2 text-sm font-bold text-navy-950 transition hover:bg-sky-300 disabled:opacity-30"
        >
          Siguiente →
        </button>
      </footer>
    </div>
  );
}
