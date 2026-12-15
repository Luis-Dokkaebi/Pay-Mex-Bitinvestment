import type { ReactNode } from "react";
import type { EvidenceLabel } from "@/lib/governance";

const LABEL_STYLE: Record<string, string> = {
  VERIFIED: "border-ok/50 text-ok bg-ok/10",
  REPORTED: "border-sky-soft/40 text-sky-soft bg-sky/5",
  HYPOTHESIS: "border-warn/40 text-warn bg-warn/10",
  TARGET: "border-sky/40 text-sky bg-sky/10",
  PROJECTED: "border-sky/40 text-sky bg-sky/10",
  "IN DEVELOPMENT": "border-violet-400/40 text-violet-300 bg-violet-400/10",
  PILOT: "border-sky/50 text-sky bg-sky/10",
  PRODUCTION: "border-ok/50 text-ok bg-ok/10",
  DEMO: "border-warn/50 text-warn bg-warn/10",
  SIMULATED: "border-warn/50 text-warn bg-warn/10",
  "NO CONECTADO": "border-line text-muted bg-navy-800",
  SANDBOX: "border-sky/40 text-sky bg-sky/10",
  PROPUESTO: "border-line text-muted bg-navy-800",
  "DISEÑO": "border-violet-400/40 text-violet-300 bg-violet-400/10",
  PILOTO: "border-sky/50 text-sky bg-sky/10",
  "PRODUCCIÓN": "border-ok/50 text-ok bg-ok/10",
  BAJO: "border-ok/50 text-ok bg-ok/10",
  MEDIO: "border-warn/50 text-warn bg-warn/10",
  ALTO: "border-bad/50 text-bad bg-bad/10",
};

export function Badge({ children, tone }: { children: ReactNode; tone?: EvidenceLabel | string }) {
  const key = tone ?? (typeof children === "string" ? children : "");
  const style = LABEL_STYLE[key] ?? "border-line text-muted bg-navy-800";
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${style}`}>
      {children}
    </span>
  );
}

export function Card({ children, className = "", title, actions, id }: { children: ReactNode; className?: string; title?: ReactNode; actions?: ReactNode; id?: string }) {
  return (
    <section id={id} className={`rounded-lg border border-line bg-navy-900/80 ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          <h3 className="text-sm font-semibold tracking-wide text-ink">{title}</h3>
          {actions}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function PageHeader({ n, title, subtitle, labels }: { n?: number; title: string; subtitle?: string; labels?: string[] }) {
  return (
    <header className="mb-6 border-b border-line pb-5">
      <div className="mb-1 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-sky">
        {n !== undefined && <span className="num">{String(n).padStart(2, "0")}</span>}
        <span>Módulo</span>
        {labels?.map((l) => <Badge key={l}>{l}</Badge>)}
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">{title}</h1>
      {subtitle && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{subtitle}</p>}
    </header>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "ok" | "warn" | "bad" }) {
  const color = tone === "ok" ? "text-ok" : tone === "warn" ? "text-warn" : tone === "bad" ? "text-bad" : "text-ink";
  return (
    <div className="rounded-md border border-line bg-navy-850 px-3 py-2.5">
      <div className="text-[11px] uppercase tracking-wider text-muted">{label}</div>
      <div className={`num mt-1 text-lg font-semibold ${color}`}>{value}</div>
      {hint && <div className="mt-0.5 text-[11px] text-muted">{hint}</div>}
    </div>
  );
}

export function Callout({ children, tone = "info", title }: { children: ReactNode; tone?: "info" | "warn" | "bad"; title?: string }) {
  const style = tone === "warn" ? "border-warn/40 bg-warn/5" : tone === "bad" ? "border-bad/40 bg-bad/5" : "border-sky/30 bg-sky/5";
  return (
    <div role="note" className={`rounded-md border px-3 py-2 text-xs leading-relaxed text-ink/90 ${style}`}>
      {title && <div className="mb-0.5 font-semibold uppercase tracking-wider text-[10px]">{title}</div>}
      {children}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-line px-4 py-8 text-center">
      <div className="text-sm font-medium text-ink">{title}</div>
      {children && <div className="mt-1 text-xs text-muted">{children}</div>}
    </div>
  );
}

export function NumberField({
  label, value, onChange, step = 1, min, max, suffix, id, help,
}: {
  label: string; value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; suffix?: string; id: string; help?: string;
}) {
  const invalid = (min !== undefined && value < min) || (max !== undefined && value > max) || !Number.isFinite(value);
  return (
    <label htmlFor={id} className="block text-xs">
      <span className="mb-1 block text-muted">{label}{suffix && <span className="ml-1 text-muted/70">({suffix})</span>}</span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        className={`num w-full rounded border bg-navy-950 px-2 py-1.5 text-sm text-ink ${invalid ? "border-bad" : "border-line focus:border-sky"}`}
        value={Number.isFinite(value) ? value : ""}
        step={step}
        min={min}
        max={max}
        aria-invalid={invalid}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      />
      {help && <span className="mt-0.5 block text-[10px] text-muted/80">{help}</span>}
    </label>
  );
}

export function SelectField<T extends string>({ label, value, options, onChange, id }: { label: string; value: T; options: readonly T[] | readonly { value: T; label: string }[]; onChange: (v: T) => void; id: string }) {
  return (
    <label htmlFor={id} className="block text-xs">
      <span className="mb-1 block text-muted">{label}</span>
      <select id={id} className="w-full rounded border border-line bg-navy-950 px-2 py-1.5 text-sm text-ink focus:border-sky" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          const l = typeof o === "string" ? o : o.label;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
    </label>
  );
}

export function TextField({ label, value, onChange, id, multiline, error, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; id: string; multiline?: boolean; error?: string; placeholder?: string; type?: string }) {
  const cls = `w-full rounded border bg-navy-950 px-2 py-1.5 text-sm text-ink ${error ? "border-bad" : "border-line focus:border-sky"}`;
  return (
    <label htmlFor={id} className="block text-xs">
      <span className="mb-1 block text-muted">{label}</span>
      {multiline ? (
        <textarea id={id} rows={3} className={cls} value={value} placeholder={placeholder} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type={type} className={cls} value={value} placeholder={placeholder} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
      )}
      {error && <span className="mt-0.5 block text-[10px] text-bad">{error}</span>}
    </label>
  );
}

export function Button({ children, onClick, variant = "primary", disabled, type = "button", title }: { children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "danger"; disabled?: boolean; type?: "button" | "submit"; title?: string }) {
  const style =
    variant === "primary" ? "bg-sky text-navy-950 hover:bg-sky-soft"
      : variant === "danger" ? "border border-bad/50 text-bad hover:bg-bad/10"
        : "border border-line text-ink hover:border-sky hover:text-sky";
  return (
    <button type={type} title={title} disabled={disabled} onClick={onClick} className={`rounded px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${style}`}>
      {children}
    </button>
  );
}

export function DataTable({ head, rows, caption }: { head: ReactNode[]; rows: ReactNode[][]; caption?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-xs">
        {caption && <caption className="mb-2 text-left text-[11px] text-muted">{caption}</caption>}
        <thead>
          <tr className="border-b border-line text-[10px] uppercase tracking-wider text-muted">
            {head.map((h, i) => <th key={i} scope="col" className="px-2 py-2 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line/60 last:border-0 hover:bg-navy-850/60">
              {r.map((c, j) => <td key={j} className="px-2 py-2 align-top">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Tabs<T extends string>({ tabs, active, onChange }: { tabs: readonly { id: T; label: string }[]; active: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={active === t.id}
          onClick={() => onChange(t.id)}
          className={`whitespace-nowrap border-b-2 px-3 py-2 text-xs font-medium transition ${active === t.id ? "border-sky text-sky" : "border-transparent text-muted hover:text-ink"}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
