"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Venture } from "@/data/types";
import { EVIDENCE_LABELS, VENTURE_STAGES } from "@/lib/governance";
import { Badge, EmptyState, SelectField } from "./ui";

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="mb-1 text-[10px] uppercase tracking-wider text-muted">{title}</div>
      <ul className="list-inside list-disc space-y-0.5 text-xs text-ink/90 marker:text-sky">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </div>
  );
}

export function VentureCard({ v, defaultOpen = false }: { v: Venture; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group rounded-lg border border-line bg-navy-900/80 open:border-sky/40">
      <summary className="flex cursor-pointer list-none flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="num text-xs text-sky">{String(v.number).padStart(2, "0")}</span>
          <Badge>{v.stage}</Badge>
          <Badge>{v.label}</Badge>
          <span className="ml-auto text-[10px] text-muted group-open:hidden">Ver ficha ▾</span>
          <span className="ml-auto hidden text-[10px] text-muted group-open:inline">Cerrar ▴</span>
        </div>
        <h3 className="text-sm font-semibold text-ink">{v.name}</h3>
        <p className="text-xs leading-relaxed text-muted">{v.summary}</p>
      </summary>
      <div className="grid gap-4 border-t border-line p-4 md:grid-cols-2">
        <div className="space-y-3 text-xs">
          <div><div className="mb-1 text-[10px] uppercase tracking-wider text-muted">Problema</div><p className="text-ink/90">{v.problem}</p></div>
          <div><div className="mb-1 text-[10px] uppercase tracking-wider text-muted">Usuario</div><p className="text-ink/90">{v.user}</p></div>
          <div><div className="mb-1 text-[10px] uppercase tracking-wider text-muted">Motor analítico</div><p className="text-ink/90">{v.engine}</p></div>
          <div><div className="mb-1 text-[10px] uppercase tracking-wider text-muted">Entregable</div><p className="text-ink/90">{v.deliverable}</p></div>
          <List title="Datos requeridos" items={v.dataRequired} />
        </div>
        <div className="space-y-3">
          <List title="KPI" items={v.kpis} />
          <List title="Riesgos" items={v.risks} />
          <List title="Integraciones potenciales (ninguna conectada)" items={v.integrations} />
          <List title="Monetización (propuesta)" items={v.monetization} />
          <div className="rounded border border-warn/30 bg-warn/5 p-2">
            <List title="Controles" items={v.guardrails} />
          </div>
          {v.demoHref && <Link href={v.demoHref} className="inline-block text-xs font-semibold text-sky hover:underline">Abrir módulo DEMO →</Link>}
        </div>
      </div>
    </details>
  );
}

export function VentureCatalog({ ventures, idPrefix }: { ventures: Venture[]; idPrefix: string }) {
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<string>("TODAS");
  const [label, setLabel] = useState<string>("TODAS");
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return ventures.filter((v) =>
      (stage === "TODAS" || v.stage === stage) &&
      (label === "TODAS" || v.label === label) &&
      (term === "" || `${v.name} ${v.summary} ${v.problem} ${v.kpis.join(" ")}`.toLowerCase().includes(term)));
  }, [ventures, q, stage, label]);

  return (
    <div>
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <label htmlFor={`${idPrefix}-q`} className="block text-xs">
          <span className="mb-1 block text-muted">Buscar</span>
          <input id={`${idPrefix}-q`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, problema, KPI…" className="w-full rounded border border-line bg-navy-950 px-2 py-1.5 text-sm text-ink focus:border-sky" />
        </label>
        <SelectField id={`${idPrefix}-stage`} label="Estado" value={stage} options={["TODAS", ...VENTURE_STAGES]} onChange={setStage} />
        <SelectField id={`${idPrefix}-label`} label="Etiqueta de evidencia" value={label} options={["TODAS", ...EVIDENCE_LABELS]} onChange={setLabel} />
      </div>
      <p className="mb-3 text-[11px] text-muted" aria-live="polite">{filtered.length} de {ventures.length} ventures</p>
      {filtered.length === 0 ? (
        <EmptyState title="Ninguna venture coincide con los filtros">Ajusta la búsqueda o restablece los filtros.</EmptyState>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">{filtered.map((v) => <VentureCard key={v.id} v={v} />)}</div>
      )}
    </div>
  );
}
