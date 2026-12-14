import type { ReactNode } from "react";

export type Evidence = "hecho" | "reportado" | "hipotesis" | "proyeccion" | "objetivo" | "prototipo";

const EVIDENCE_STYLE: Record<Evidence, { label: string; cls: string }> = {
  hecho: { label: "Hecho comprobado", cls: "bg-emerald-50 text-emerald-800 ring-emerald-600/30" },
  reportado: { label: "Reportado · pendiente de validación", cls: "bg-amber-50 text-amber-800 ring-amber-600/30" },
  hipotesis: { label: "Hipótesis comercial", cls: "bg-sky-50 text-sky-800 ring-sky-600/30" },
  proyeccion: { label: "Proyección financiera", cls: "bg-indigo-50 text-indigo-800 ring-indigo-600/30" },
  objetivo: { label: "Objetivo futuro", cls: "bg-violet-50 text-violet-800 ring-violet-600/30" },
  prototipo: { label: "Prototipo · no productivo", cls: "bg-slate-100 text-slate-700 ring-slate-500/30" },
};

export function EvidenceBadge({ kind }: { kind: Evidence }) {
  const s = EVIDENCE_STYLE[kind];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${s.cls}`}>
      {s.label}
    </span>
  );
}

type SectionProps = {
  id: string;
  index: number;
  title: string;
  kicker: string;
  intro?: string;
  children: ReactNode;
  tone?: "light" | "white";
};

export function Section({ id, index, title, kicker, intro, children, tone = "white" }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`border-b border-slate-200 ${tone === "white" ? "bg-white" : "bg-slate-50"}`}
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex items-baseline gap-4">
          <span className="text-4xl font-black tabular-nums text-sky-brand/40 sm:text-5xl">
            {String(index).padStart(2, "0")}
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-600">{kicker}</p>
            <h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              {title}
            </h2>
          </div>
        </div>
        {intro ? <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">{intro}</p> : null}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-navy-900/5 ${className}`}>
      {children}
    </div>
  );
}

type StatProps = {
  label: string;
  value: string;
  hint?: string;
  isAccent?: boolean;
};

export function Stat({ label, value, hint, isAccent = false }: StatProps) {
  const box = isAccent ? "bg-navy-900 text-white" : "bg-slate-50 text-navy-900 ring-1 ring-slate-200";
  return (
    <div className={`rounded-xl p-4 ${box}`}>
      <p className={`text-[11px] font-medium uppercase tracking-wider ${isAccent ? "text-sky-brand" : "text-slate-500"}`}>
        {label}
      </p>
      <p className="mt-1 break-words text-lg font-bold leading-tight tabular-nums sm:text-xl">{value}</p>
      {hint ? <p className={`mt-1 text-xs ${isAccent ? "text-slate-300" : "text-slate-500"}`}>{hint}</p> : null}
    </div>
  );
}

type NumberFieldProps = {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
};

export function NumberField({ label, value, onChange, step = 1, min = 0, max, suffix }: NumberFieldProps) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between gap-2 text-xs font-medium text-slate-600">
        <span>{label}</span>
        {suffix ? <span className="text-slate-400">{suffix}</span> : null}
      </span>
      <input
        type="number"
        inputMode="decimal"
        className="num-input"
        value={Number.isFinite(value) ? value : 0}
        step={step}
        min={min}
        max={max}
        onChange={(e) => {
          const raw = Number(e.target.value);
          const bounded = Number.isFinite(raw) ? Math.max(min, max === undefined ? raw : Math.min(max, raw)) : min;
          onChange(bounded);
        }}
      />
    </label>
  );
}

export function Warning({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <strong className="font-semibold">Advertencia: </strong>
      {children}
    </div>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 text-sm text-slate-700">
      {items.map((it) => (
        <li key={it} className="flex gap-2">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-brand" aria-hidden />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

type SegmentedProps<T extends string> = {
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  label: string;
};

export function Segmented<T extends string>({ value, options, onChange, label }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl bg-slate-100 p-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(o)}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
            value === o ? "bg-navy-900 text-white shadow" : "text-slate-600 hover:text-navy-900"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
