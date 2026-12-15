"use client";

import { useMemo, useState } from "react";
import { cashConversionCycle, liquidityForecast, reconcile, type CashFlowItem, type LedgerEntry } from "@/lib/treasury";
import { fmtMoney, fmtNum } from "@/lib/format";
import { ChartFrame, LineChart } from "@/components/charts";
import { Badge, Button, Callout, Card, DataTable, NumberField, SelectField, Stat, TextField } from "@/components/ui";
import { useApp } from "@/components/providers";

const SIM_FLOWS: CashFlowItem[] = [
  { id: "f1", label: "Cobranza cliente A (SIMULATED)", week: 2, amount: 120000, certainty: "CONFIRMED" },
  { id: "f2", label: "Pago proveedor importación (SIMULATED)", week: 3, amount: -180000, certainty: "CONFIRMED" },
  { id: "f3", label: "Nómina (SIMULATED)", week: 4, amount: -90000, certainty: "CONFIRMED" },
  { id: "f4", label: "Cobranza cliente B (SIMULATED)", week: 5, amount: 150000, certainty: "PROBABLE" },
  { id: "f5", label: "Venta nueva (SIMULATED)", week: 8, amount: 80000, certainty: "HYPOTHESIS" },
];
const SIM_BANK: LedgerEntry[] = [
  { id: "b1", date: "2026-12-01", amount: 120000, reference: "FAC-001" },
  { id: "b2", date: "2026-12-03", amount: -45000, reference: "TRF-889" },
  { id: "b3", date: "2026-12-05", amount: -1250, reference: "COM-BANC" },
];
const SIM_BOOK: LedgerEntry[] = [
  { id: "k1", date: "2026-12-01", amount: 120000, reference: "FAC-001" },
  { id: "k2", date: "2026-12-04", amount: -45000, reference: "OC-334" },
  { id: "k3", date: "2026-12-06", amount: -8000, reference: "OC-335" },
];

export function TreasuryTab() {
  const { log } = useApp();
  const [ccc, setCcc] = useState({ inventoryDays: 0, receivableDays: 0, payableDays: 0 });
  const [opening, setOpening] = useState(0);
  const [minimum, setMinimum] = useState(0);
  const [weeks, setWeeks] = useState(13);
  const [flows, setFlows] = useState<CashFlowItem[]>([]);
  const [draft, setDraft] = useState<{ label: string; week: number; amount: number; certainty: CashFlowItem["certainty"] }>({ label: "", week: 1, amount: 0, certainty: "CONFIRMED" });
  const [approved, setApproved] = useState<Record<string, boolean>>({});
  const [isExample, setIsExample] = useState(false);

  const cccValue = (() => { try { return cashConversionCycle(ccc); } catch { return null; } })();
  const forecast = useMemo(() => { try { return liquidityForecast(opening, flows, weeks, minimum); } catch { return null; } }, [opening, flows, weeks, minimum]);
  const rec = useMemo(() => reconcile(isExample ? SIM_BANK : [], isExample ? SIM_BOOK : []), [isExample]);
  const breachWeeks = forecast?.filter((p) => p.belowMinimum).map((p) => p.week) ?? [];

  const loadExample = () => {
    setCcc({ inventoryDays: 45, receivableDays: 50, payableDays: 30 });
    setOpening(200000); setMinimum(50000); setFlows(SIM_FLOWS); setIsExample(true);
  };
  const addFlow = () => {
    if (draft.label.trim().length < 2 || draft.amount === 0 || draft.week < 1 || draft.week > weeks) return;
    setFlows((f) => [...f, { id: `f${Date.now()}`, ...draft, label: draft.label.trim() }]);
    setDraft((d) => ({ ...d, label: "", amount: 0 }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" onClick={loadExample}>Cargar ejemplo SIMULATED</Button>
        <Button variant="ghost" onClick={() => { setFlows([]); setOpening(0); setMinimum(0); setCcc({ inventoryDays: 0, receivableDays: 0, payableDays: 0 }); setIsExample(false); }}>Limpiar</Button>
        {isExample && <Badge tone="SIMULATED">SIMULATED</Badge>}
      </div>
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card title="Cash conversion cycle">
          <div className="grid grid-cols-3 gap-2">
            <NumberField id="t-dio" label="DIO" suffix="días" value={ccc.inventoryDays} onChange={(v) => setCcc((c) => ({ ...c, inventoryDays: v }))} min={0} />
            <NumberField id="t-dso" label="DSO" suffix="días" value={ccc.receivableDays} onChange={(v) => setCcc((c) => ({ ...c, receivableDays: v }))} min={0} />
            <NumberField id="t-dpo" label="DPO" suffix="días" value={ccc.payableDays} onChange={(v) => setCcc((c) => ({ ...c, payableDays: v }))} min={0} />
          </div>
          <div className="mt-3"><Stat label="CCC = DIO + DSO − DPO" value={cccValue === null ? "Entrada inválida" : `${fmtNum(cccValue)} días`} /></div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <NumberField id="t-open" label="Saldo inicial" suffix="MXN" value={opening} onChange={setOpening} />
            <NumberField id="t-min" label="Caja mínima" suffix="MXN" value={minimum} onChange={setMinimum} min={0} />
            <NumberField id="t-w" label="Semanas" value={weeks} onChange={setWeeks} min={1} max={52} />
          </div>
        </Card>
        <div className="space-y-4">
          <Card title="Flujos proyectados">
            <div className="grid gap-2 sm:grid-cols-5">
              <div className="sm:col-span-2"><TextField id="t-lbl" label="Concepto" value={draft.label} onChange={(v) => setDraft((d) => ({ ...d, label: v }))} /></div>
              <NumberField id="t-wk" label="Semana" value={draft.week} onChange={(v) => setDraft((d) => ({ ...d, week: v }))} min={1} max={weeks} />
              <NumberField id="t-amt" label="Monto (±)" value={draft.amount} onChange={(v) => setDraft((d) => ({ ...d, amount: v }))} />
              <SelectField id="t-cert" label="Certeza" value={draft.certainty} options={["CONFIRMED", "PROBABLE", "HYPOTHESIS"] as const} onChange={(v) => setDraft((d) => ({ ...d, certainty: v }))} />
            </div>
            <div className="mt-2"><Button onClick={addFlow} disabled={draft.label.trim().length < 2 || draft.amount === 0}>Agregar flujo</Button></div>
            <div className="mt-3">
              {flows.length === 0 ? <p className="text-xs text-muted">Sin flujos capturados.</p> : (
                <DataTable head={["Semana", "Concepto", "Monto", "Certeza", ""]} rows={[...flows].sort((a, b) => a.week - b.week).map((f) => [f.week, f.label, fmtMoney(f.amount), <Badge key="c" tone={f.certainty === "HYPOTHESIS" ? "HYPOTHESIS" : f.certainty === "PROBABLE" ? "PROJECTED" : "VERIFIED"}>{f.certainty}</Badge>, <Button key="x" variant="danger" onClick={() => setFlows((x) => x.filter((y) => y.id !== f.id))}>Quitar</Button>])} />
              )}
            </div>
          </Card>
        </div>
      </div>
      {forecast && (
        <ChartFrame title={`Forecast de liquidez ${weeks} semanas (entradas ponderadas por certeza)`} meta={{ source: isExample ? "Ejemplo SIMULATED" : "Flujos capturados", period: `${weeks} semanas`, unit: "MXN", updatedAt: new Date().toISOString().slice(0, 10), demo: isExample }} table={{ head: ["Semana", "Entradas pond.", "Salidas", "Cierre"], rows: forecast.map((p) => [p.week, fmtNum(p.inflow), fmtNum(p.outflow), fmtNum(p.closing)]) }}>
          <LineChart series={[{ name: "Saldo de cierre", values: [opening, ...forecast.map((p) => p.closing)] }, { name: "Caja mínima", values: Array(weeks + 1).fill(minimum) }]} xLabel={(i) => `Sem ${i}`} yFormat={(v) => fmtNum(v)} />
          {breachWeeks.length > 0 && <div className="pb-3"><Callout tone="bad" title="Alerta">Saldo bajo caja mínima en semana(s): {breachWeeks.join(", ")}.</Callout></div>}
        </ChartFrame>
      )}
      <Card title="Conciliación asistida (requiere aprobación humana)">
        {!isExample ? <p className="text-xs text-muted">Sin extractos. Carga el ejemplo SIMULATED; la conexión bancaria está NO CONECTADO.</p> : (
          <>
            <DataTable head={["Banco", "Libros", "Monto", "Criterio", "Revisión"]} rows={rec.matched.map((m) => [m.bank.reference, m.book.reference, fmtMoney(m.bank.amount), m.bank.reference === m.book.reference ? "Referencia + monto" : "Monto + fecha ±3d", approved[m.bank.id] ? <Badge key="a" tone="VERIFIED">APROBADO</Badge> : <Button key="b" variant="ghost" onClick={() => { setApproved((a) => ({ ...a, [m.bank.id]: true })); log({ module: "Treasury", action: "CONCILIACIÓN APROBADA", detail: `${m.bank.reference} ↔ ${m.book.reference} (SIMULATED)` }); }}>Aprobar match</Button>])} />
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <Callout tone="warn" title="Sin match en banco">{rec.unmatchedBank.map((x) => `${x.reference} ${fmtMoney(x.amount)}`).join(" · ") || "—"}</Callout>
              <Callout tone="warn" title="Sin match en libros">{rec.unmatchedBook.map((x) => `${x.reference} ${fmtMoney(x.amount)}`).join(" · ") || "—"}</Callout>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
