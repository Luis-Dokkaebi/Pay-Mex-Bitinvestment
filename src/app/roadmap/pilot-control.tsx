"use client";

import { useState } from "react";
import { PILOT_CANDIDATES } from "@/data/roadmap";
import { canSelectPilot, MAX_ACTIVE_PILOTS, pilotScorecardSchema, type PilotScorecard } from "@/lib/governance";
import { fmtMoney } from "@/lib/format";
import { Badge, Button, Callout, Card, DataTable, NumberField, TextField } from "@/components/ui";
import { useApp } from "@/components/providers";

const TEXT_FIELDS: [keyof PilotScorecard, string][] = [
  ["problem", "Problema"], ["currentProcess", "Proceso actual"], ["user", "Usuario"], ["owner", "Responsable"],
  ["dataAndRights", "Datos y derechos"], ["baseline", "Baseline"], ["scope", "Alcance"], ["exclusions", "Exclusiones"],
  ["kpis", "KPI y medición"], ["risks", "Riesgos"], ["approvals", "Aprobaciones"], ["successCriteria", "Criterios de éxito"],
  ["pauseCriteria", "Criterios de pausa"], ["cancelCriteria", "Criterios de cancelación"], ["evidence", "Evidencias"],
];

const blank = (pilot: string): PilotScorecard => ({
  pilot, problem: "", currentProcess: "", user: "", owner: "", dataAndRights: "", baseline: "", scope: "", exclusions: "", kpis: "", risks: "",
  costPersonnel: 0, costCompute: 0, costData: 0, costSupport: 0, approvals: "", successCriteria: "", pauseCriteria: "", cancelCriteria: "", evidence: "", evaluationDate: "",
});

export function PilotControl() {
  const { log } = useApp();
  const [selected, setSelected] = useState<string[]>([]);
  const [cards, setCards] = useState<Record<string, PilotScorecard>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const toggle = (id: string, name: string) => {
    if (selected.includes(id)) {
      setSelected((s) => s.filter((x) => x !== id));
      log({ module: "Roadmap", action: "PILOTO DESELECCIONADO", detail: name });
      return;
    }
    if (!canSelectPilot(selected, id)) { setNotice(`Máximo ${MAX_ACTIVE_PILOTS} pilotos en la ventana 0–30 días.`); return; }
    setNotice(null);
    setSelected((s) => [...s, id]);
    setCards((c) => ({ ...c, [id]: c[id] ?? blank(name) }));
    log({ module: "Roadmap", action: "PILOTO SELECCIONADO", detail: name });
  };

  const card = editing ? cards[editing] : null;
  const setField = (k: keyof PilotScorecard, v: string | number) => editing && setCards((c) => ({ ...c, [editing]: { ...c[editing], [k]: v } }));

  const save = () => {
    if (!editing || !card) return;
    const r = pilotScorecardSchema.safeParse(card);
    if (!r.success) {
      const e: Record<string, string> = {};
      r.error.issues.forEach((i) => { e[String(i.path[0])] = i.message; });
      setErrors(e);
      return;
    }
    setErrors({});
    setSaved((s) => ({ ...s, [editing]: true }));
    log({ module: "Roadmap", action: "SCORECARD GUARDADO", detail: `${card.pilot} · evaluación ${card.evaluationDate} · costo total ${card.costPersonnel + card.costCompute + card.costData + card.costSupport}` });
  };

  return (
    <div className="space-y-4">
      <Card title={`Selección de pilotos (${selected.length}/${MAX_ACTIVE_PILOTS})`}>
        {notice && <div className="mb-3"><Callout tone="warn">{notice}</Callout></div>}
        <DataTable head={["Piloto candidato", "Contraparte", "Estado", "Scorecard", ""]} rows={PILOT_CANDIDATES.map((p) => [p.name, p.partner, selected.includes(p.id) ? <Badge key="s" tone="PILOTO">SELECCIONADO</Badge> : <Badge key="s" tone="PROPUESTO">CANDIDATO</Badge>, saved[p.id] ? <Badge key="c" tone="VERIFIED">COMPLETO</Badge> : selected.includes(p.id) ? <Badge key="c" tone="HYPOTHESIS">PENDIENTE</Badge> : "—", <span key="a" className="flex gap-1"><Button variant="ghost" onClick={() => toggle(p.id, p.name)}>{selected.includes(p.id) ? "Quitar" : "Seleccionar"}</Button>{selected.includes(p.id) && <Button variant="ghost" onClick={() => { setEditing(p.id); setErrors({}); }}>Scorecard</Button>}</span>])} />
      </Card>
      {editing && card && (
        <Card title={`Pilot scorecard · ${card.pilot}`} actions={<div className="flex gap-2"><Button onClick={save}>Validar y guardar</Button><Button variant="ghost" onClick={() => setEditing(null)}>Cerrar</Button></div>}>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {TEXT_FIELDS.map(([k, l]) => <TextField key={k} id={`sc-${k}`} label={l} value={String(card[k])} onChange={(v) => setField(k, v)} multiline={["problem", "currentProcess", "scope", "risks", "kpis"].includes(k)} error={errors[k]} />)}
            <TextField id="sc-date" type="date" label="Fecha de evaluación" value={card.evaluationDate} onChange={(v) => setField("evaluationDate", v)} error={errors.evaluationDate} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-5">
            <NumberField id="sc-cp" label="Costo personal" value={card.costPersonnel} onChange={(v) => setField("costPersonnel", v)} min={0} />
            <NumberField id="sc-cc" label="Costo cómputo" value={card.costCompute} onChange={(v) => setField("costCompute", v)} min={0} />
            <NumberField id="sc-cd" label="Costo datos" value={card.costData} onChange={(v) => setField("costData", v)} min={0} />
            <NumberField id="sc-cs" label="Costo soporte" value={card.costSupport} onChange={(v) => setField("costSupport", v)} min={0} />
            <div className="rounded border border-line bg-navy-850 p-2 text-xs"><div className="text-muted">Costo real total</div><div className="num">{fmtMoney(card.costPersonnel + card.costCompute + card.costData + card.costSupport)}</div></div>
          </div>
          {Object.keys(errors).length > 0 && <div className="mt-3"><Callout tone="bad">Completa los campos marcados ({Object.keys(errors).length}).</Callout></div>}
          {saved[editing] && <div className="mt-3"><Callout>Scorecard validado y registrado en auditoría.</Callout></div>}
        </Card>
      )}
    </div>
  );
}
