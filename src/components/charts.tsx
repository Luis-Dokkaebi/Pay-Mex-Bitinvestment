"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { Badge } from "./ui";

/** Categorical slots validated on the navy surface (#071228) with the dataviz palette validator. Fixed order, never cycled. */
export const SERIES = ["#338ced", "#e76624", "#9887ef", "#00a888"] as const;

export interface ChartMeta {
  source: string;
  period: string;
  unit: string;
  updatedAt: string;
  demo?: boolean;
}

export function ChartFrame({ title, meta, children, table }: { title: string; meta: ChartMeta; children: ReactNode; table?: { head: string[]; rows: (string | number)[][] } }) {
  return (
    <figure className="rounded-lg border border-line bg-navy-900/80">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <span className="text-sm font-semibold text-ink">{title}</span>
        {meta.demo && <Badge tone="DEMO">DEMO / SIMULATED</Badge>}
      </figcaption>
      <div className="px-2 pt-3 sm:px-4">{children}</div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 border-t border-line px-4 py-2 text-[10px] text-muted sm:grid-cols-4">
        <div><dt className="inline uppercase tracking-wider">Fuente: </dt><dd className="inline text-ink/80">{meta.source}</dd></div>
        <div><dt className="inline uppercase tracking-wider">Periodo: </dt><dd className="inline text-ink/80">{meta.period}</dd></div>
        <div><dt className="inline uppercase tracking-wider">Unidad: </dt><dd className="inline text-ink/80">{meta.unit}</dd></div>
        <div><dt className="inline uppercase tracking-wider">Actualizado: </dt><dd className="inline text-ink/80">{meta.updatedAt}</dd></div>
      </dl>
      {table && (
        <details className="border-t border-line px-4 py-2 text-xs">
          <summary className="cursor-pointer text-muted hover:text-sky">Ver tabla de datos</summary>
          <div className="mt-2 max-h-64 overflow-auto">
            <table className="w-full text-left text-[11px]">
              <thead><tr className="text-muted">{table.head.map((h) => <th key={h} className="px-1 py-1 font-medium">{h}</th>)}</tr></thead>
              <tbody>{table.rows.map((r, i) => <tr key={i} className="border-t border-line/50">{r.map((c, j) => <td key={j} className="num px-1 py-0.5">{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}

export interface LineSeries {
  name: string;
  values: (number | null)[];
}

interface LineChartProps {
  series: LineSeries[];
  height?: number;
  /** Index where a vertical marker is drawn (e.g. IS/OOS split). */
  marker?: { index: number; label: string };
  /** Per-index shading flag (e.g. stressed regime). */
  shade?: (boolean | null)[];
  shadeLabel?: string;
  xLabel?: (i: number) => string;
  yFormat?: (v: number) => string;
  zeroLine?: boolean;
}

const MAX_POINTS = 360;

function downsample(len: number): number[] {
  if (len <= MAX_POINTS) return Array.from({ length: len }, (_, i) => i);
  const step = (len - 1) / (MAX_POINTS - 1);
  return Array.from({ length: MAX_POINTS }, (_, i) => Math.round(i * step));
}

export function LineChart({ series, height = 220, marker, shade, shadeLabel, xLabel = (i) => `t${i}`, yFormat = (v) => v.toFixed(2), zeroLine }: LineChartProps) {
  const W = 720;
  const H = height;
  const pad = { l: 52, r: 12, t: 10, b: 22 };
  const len = Math.max(0, ...series.map((s) => s.values.length));
  const idx = useMemo(() => downsample(len), [len]);
  const [hover, setHover] = useState<number | null>(null);
  const clipId = useId();

  const all = series.flatMap((s) => s.values.filter((v): v is number => v !== null && Number.isFinite(v)));
  if (len < 2 || all.length === 0) {
    return <div className="flex h-40 items-center justify-center text-xs text-muted">Sin datos suficientes para graficar.</div>;
  }
  let min = Math.min(...all);
  let max = Math.max(...all);
  if (zeroLine) { min = Math.min(min, 0); max = Math.max(max, 0); }
  if (min === max) { min -= 1; max += 1; }
  const x = (i: number) => pad.l + (i / (len - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => min + f * (max - min));

  const path = (vals: (number | null)[]) => {
    let d = "";
    let pen = false;
    idx.forEach((i) => {
      const v = vals[i];
      if (v === null || v === undefined || !Number.isFinite(v)) { pen = false; return; }
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };

  const shadeRects: { from: number; to: number }[] = [];
  if (shade) {
    let start: number | null = null;
    shade.forEach((s, i) => {
      if (s && start === null) start = i;
      if (!s && start !== null) { shadeRects.push({ from: start, to: i }); start = null; }
    });
    if (start !== null) shadeRects.push({ from: start, to: len - 1 });
  }

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (len - 1));
    setHover(Math.max(0, Math.min(len - 1, i)));
  };

  return (
    <div className="relative">
      {series.length >= 2 && (
        <ul className="mb-1 flex flex-wrap gap-3 px-1 text-[11px] text-muted" aria-label="Leyenda">
          {series.map((s, k) => (
            <li key={s.name} className="flex items-center gap-1.5"><span className="inline-block h-0.5 w-4 rounded" style={{ background: SERIES[k % SERIES.length] }} />{s.name}</li>
          ))}
          {shadeLabel && <li className="flex items-center gap-1.5"><span className="inline-block h-3 w-4 rounded-sm bg-white/10" />{shadeLabel}</li>}
        </ul>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full touch-none select-none" role="img" aria-label={series.map((s) => s.name).join(", ")} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <defs><clipPath id={clipId}><rect x={pad.l} y={pad.t} width={W - pad.l - pad.r} height={H - pad.t - pad.b} /></clipPath></defs>
        {ticks.map((t, k) => (
          <g key={k}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#1c2f52" strokeWidth={1} />
            <text x={pad.l - 6} y={y(t) + 3} textAnchor="end" fontSize={10} fill="#8ea3c4" className="num">{yFormat(t)}</text>
          </g>
        ))}
        {zeroLine && <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="#8ea3c4" strokeWidth={1} strokeDasharray="3 3" />}
        <g clipPath={`url(#${clipId})`}>
          {shadeRects.map((r, k) => <rect key={k} x={x(r.from)} y={pad.t} width={Math.max(1, x(r.to) - x(r.from))} height={H - pad.t - pad.b} fill="rgba(255,255,255,0.07)" />)}
          {series.map((s, k) => <path key={s.name} d={path(s.values)} fill="none" stroke={SERIES[k % SERIES.length]} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />)}
        </g>
        {marker && (
          <g>
            <line x1={x(marker.index)} x2={x(marker.index)} y1={pad.t} y2={H - pad.b} stroke="#e8eef8" strokeWidth={1} strokeDasharray="4 3" />
            <text x={x(marker.index) + 4} y={pad.t + 10} fontSize={10} fill="#e8eef8">{marker.label}</text>
          </g>
        )}
        <text x={pad.l} y={H - 6} fontSize={10} fill="#8ea3c4">{xLabel(0)}</text>
        <text x={W - pad.r} y={H - 6} fontSize={10} fill="#8ea3c4" textAnchor="end">{xLabel(len - 1)}</text>
        {hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="#8ea3c4" strokeWidth={1} />
            {series.map((s, k) => {
              const v = s.values[hover];
              return v !== null && v !== undefined && Number.isFinite(v)
                ? <circle key={s.name} cx={x(hover)} cy={y(v)} r={4} fill={SERIES[k % SERIES.length]} stroke="#071228" strokeWidth={2} />
                : null;
            })}
          </g>
        )}
      </svg>
      {hover !== null && (
        <div className="pointer-events-none absolute top-6 z-10 rounded border border-line bg-navy-950/95 px-2 py-1.5 text-[11px] shadow-lg" style={{ left: `${Math.min(70, (x(hover) / W) * 100)}%` }}>
          <div className="mb-0.5 text-muted">{xLabel(hover)}</div>
          {series.map((s, k) => (
            <div key={s.name} className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: SERIES[k % SERIES.length] }} />
              <span className="text-muted">{s.name}</span>
              <span className="num ml-auto pl-2 text-ink">{s.values[hover] !== null && s.values[hover] !== undefined ? yFormat(s.values[hover] as number) : "—"}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BarChart({ data, format = (v) => v.toFixed(2), height }: { data: { label: string; value: number }[]; format?: (v: number) => string; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  if (data.length === 0) return <div className="flex h-24 items-center justify-center text-xs text-muted">Sin datos.</div>;
  const maxAbs = Math.max(...data.map((d) => Math.abs(d.value)), 1e-12);
  const hasNeg = data.some((d) => d.value < 0);
  return (
    <ul className="space-y-1.5" style={height ? { minHeight: height } : undefined}>
      {data.map((d, i) => {
        const pct = (Math.abs(d.value) / maxAbs) * (hasNeg ? 50 : 100);
        const left = hasNeg ? (d.value < 0 ? 50 - pct : 50) : 0;
        return (
          <li key={d.label} className="grid grid-cols-[minmax(90px,38%)_1fr_auto] items-center gap-2 text-[11px]" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
            <span className="truncate text-muted" title={d.label}>{d.label}</span>
            <span className="relative block h-3.5 rounded bg-navy-800">
              {hasNeg && <span className="absolute inset-y-0 left-1/2 w-px bg-muted/50" />}
              <span className="absolute inset-y-0 rounded" style={{ left: `${left}%`, width: `${Math.max(0.5, pct)}%`, background: hover === i ? "#6aa8f2" : SERIES[0] }} />
            </span>
            <span className="num w-24 text-right text-ink">{format(d.value)}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function Histogram({ values, bins = 30, format = (v) => v.toFixed(2), markers = [] }: { values: number[]; bins?: number; format?: (v: number) => string; markers?: { value: number; label: string }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  if (values.length === 0) return <div className="flex h-24 items-center justify-center text-xs text-muted">Sin datos.</div>;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const width = (max - min) / bins || 1;
  const counts = Array.from({ length: bins }, () => 0);
  values.forEach((v) => { counts[Math.min(bins - 1, Math.floor((v - min) / width))] += 1; });
  const top = Math.max(...counts);
  const W = 720; const H = 160; const pad = { l: 8, r: 8, t: 14, b: 20 };
  const bw = (W - pad.l - pad.r) / bins;
  const xv = (v: number) => pad.l + ((v - min) / (max - min || 1)) * (W - pad.l - pad.r);
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Histograma de la distribución simulada">
        {counts.map((c, i) => {
          const h = (c / top) * (H - pad.t - pad.b);
          return (
            <g key={i} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
              <rect x={pad.l + i * bw} y={pad.t} width={bw} height={H - pad.t - pad.b} fill="transparent" />
              <rect x={pad.l + i * bw + 1} y={H - pad.b - h} width={Math.max(1, bw - 2)} height={h} rx={2} fill={hover === i ? "#6aa8f2" : SERIES[0]} />
            </g>
          );
        })}
        {markers.map((m) => (
          <g key={m.label}>
            <line x1={xv(m.value)} x2={xv(m.value)} y1={pad.t - 4} y2={H - pad.b} stroke="#e8eef8" strokeDasharray="4 3" />
            <text x={xv(m.value) + 3} y={pad.t + 2} fontSize={10} fill="#e8eef8">{m.label}</text>
          </g>
        ))}
        <text x={pad.l} y={H - 5} fontSize={10} fill="#8ea3c4">{format(min)}</text>
        <text x={W - pad.r} y={H - 5} fontSize={10} fill="#8ea3c4" textAnchor="end">{format(max)}</text>
      </svg>
      {hover !== null && (
        <div className="pointer-events-none absolute left-2 top-0 rounded border border-line bg-navy-950/95 px-2 py-1 text-[11px]">
          <span className="num">{format(min + hover * width)} … {format(min + (hover + 1) * width)}</span>
          <span className="ml-2 text-muted">n = {counts[hover]}</span>
        </div>
      )}
    </div>
  );
}
