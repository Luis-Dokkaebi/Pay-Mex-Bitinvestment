"use client";

import { useEffect, useMemo, useState } from "react";
import { applyScenario, computeVenture, consolidate, EMPTY_ASSUMPTIONS, netDollarRetention, SCENARIO_FACTORS, SIMULATED_EXAMPLE, ventureAssumptionsSchema, type Scenario, type VentureAssumptions, type VentureOutputs } from "@/lib/economics";
import { fmtMoney, fmtNum, fmtPct } from "@/lib/format";
import { PAYMEX_VENTURES } from "@/data/ventures-paymex";
import { GIL_VENTURES } from "@/data/ventures-gil";
import { Badge, Button, Callout, Card, DataTable, NumberField, SelectField, Stat } from "@/components/ui";
import { useApp } from "@/components/providers";

const VENTURES = [...PAYMEX_VENTURES, ...GIL_VENTURES];
const STORE_KEY = "pmx.economics.v1";
const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: "conservative", label: "Conservador" },
  { value: "base", label: "Base" },
  { value: "expansive", label: "Expansivo" },
];

type Store = Record<string, VentureAssumptions>;

function safeCompute(a: VentureAssumptions): { out: VentureOutputs | null; error: string | null } {
  try {
    return { out: computeVenture(a), error: null };
  } catch (e) {
    return { out: null, error: e instanceof Error ? e.message.slice(0, 200) : "Entrada inválida" };
  }
}

export function EconomicsSimulator() {
  const { log } = useApp();
  const [store, setStore] = useState<Store>({});
  const [selected, setSelected] = useState(VENTURES[0].id);
  const [scenario, setScenario] = useState<Scenario>("base");
  const [simulatedIds, setSimulatedIds] = useState<string[]>([]);
  const [ndr, setNdr] = useState({ start: 0, expansion: 0, contraction: 0, churned: 0 });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { store: Store; simulatedIds: string[] };
      const clean: Store = {};
      Object.entries(parsed.store ?? {}).forEach(([k, v]) => {
        const r = ventureAssumptionsSchema.safeParse(v);
        if (r.success && VENTURES.some((x) => x.id === k)) clean[k] = r.data;
      });
      setStore(clean);
      setSimulatedIds(Array.isArray(parsed.simulatedIds) ? parsed.simulatedIds.filter((x) => typeof x === "string") : []);
    } catch {
      /* corrupted storage: start empty */
    }
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify({ store, simulatedIds })); } catch { /* storage unavailable */ }
  }, [store, simulatedIds]);

  const a = store[selected] ?? EMPTY_ASSUMPTIONS;
  const update = (patch: Partial<VentureAssumptions>) => setStore((s) => ({ ...s, [selected]: { ...(s[selected] ?? EMPTY_ASSUMPTIONS), ...patch } }));
  const num = (k: keyof VentureAssumptions) => (v: number) => update({ [k]: v } as Partial<VentureAssumptions>);
  const nested = (group: "directCosts" | "operatingExpenses", k: string) => (v: number) => update({ [group]: { ...a[group], [k]: v } } as Partial<VentureAssumptions>);

  const current = safeCompute(applyScenario(a, scenario));
  const captured = Object.keys(store);
  const rows = useMemo(() => captured.map((id) => ({ id, ...safeCompute(applyScenario(store[id], scenario)) })), [captured, store, scenario]);
  const consolidated = useMemo(() => {
    try {
      return { c: consolidate(captured.map((id) => applyScenario(store[id], scenario))), error: null as string | null };
    } catch (e) {
      return { c: null, error: e instanceof Error ? e.message.slice(0, 200) : "Error" };
    }
  }, [captured, store, scenario]);
  const ndrValue = (() => { try { return netDollarRetention(ndr.start, ndr.expansion, ndr.contraction, ndr.churned); } catch { return null; } })();
  const name = (id: string) => VENTURES.find((v) => v.id === id)?.name ?? id;
  const isSim = simulatedIds.includes(selected);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
        <SelectField id="ec-v" label="Venture" value={selected} options={VENTURES.map((v) => ({ value: v.id, label: `${v.group === "GIL DYNAMIC SOFTWARE" ? "GIL" : "PMX"} ${String(v.number).padStart(2, "0")} · ${v.name}` }))} onChange={setSelected} />
        <SelectField id="ec-s" label="Escenario" value={scenario} options={SCENARIOS} onChange={setScenario} />
        <div className="flex items-end gap-2">
          <Button variant="ghost" onClick={() => { setStore((s) => ({ ...s, [selected]: SIMULATED_EXAMPLE })); setSimulatedIds((x) => [...new Set([...x, selected])]); log({ module: "Economics", action: "EJEMPLO SIMULATED CARGADO", detail: name(selected) }); }}>Ejemplo SIMULATED</Button>
          <Button variant="danger" onClick={() => { setStore((s) => { const n = { ...s }; delete n[selected]; return n; }); setSimulatedIds((x) => x.filter((y) => y !== selected)); }}>Vaciar</Button>
        </div>
      </div>
      <p className="text-[11px] text-muted">Factores {scenario}: conversión ×{SCENARIO_FACTORS[scenario].conversion}, precio ×{SCENARIO_FACTORS[scenario].price}, churn ×{SCENARIO_FACTORS[scenario].churn}, costos ×{SCENARIO_FACTORS[scenario].cost}. {isSim && <Badge tone="SIMULATED">SIMULATED</Badge>}</p>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Card title="Supuestos anuales (capturados por usuario)">
          <div className="space-y-4">
            <fieldset className="grid grid-cols-2 gap-2 md:grid-cols-3"><legend className="mb-1 text-[10px] uppercase tracking-wider text-sky">Demanda</legend>
              <NumberField id="ec-pc" label="Clientes potenciales" value={a.potentialClients} onChange={num("potentialClients")} min={0} />
              <NumberField id="ec-pi" label="Pilotos" value={a.pilots} onChange={num("pilots")} min={0} />
              <NumberField id="ec-cr" label="Conversión piloto→pago" suffix="0–1" value={a.conversionRate} step={0.05} onChange={num("conversionRate")} min={0} max={1} />
            </fieldset>
            <fieldset className="grid grid-cols-2 gap-2 md:grid-cols-4"><legend className="mb-1 text-[10px] uppercase tracking-wider text-sky">Precio</legend>
              <NumberField id="ec-ip" label="Implementación" suffix="por cliente" value={a.implementationPrice} onChange={num("implementationPrice")} min={0} />
              <NumberField id="ec-ms" label="Suscripción" suffix="mensual" value={a.monthlySubscription} onChange={num("monthlySubscription")} min={0} />
              <NumberField id="ec-al" label="Licencia" suffix="anual" value={a.annualLicense} onChange={num("annualLicense")} min={0} />
              <NumberField id="ec-sv" label="Servicios" suffix="total anual" value={a.servicesRevenue} onChange={num("servicesRevenue")} min={0} />
            </fieldset>
            <fieldset className="grid grid-cols-2 gap-2 md:grid-cols-4"><legend className="mb-1 text-[10px] uppercase tracking-wider text-sky">Costos directos (anual)</legend>
              <NumberField id="ec-cl" label="Nube" value={a.directCosts.cloud} onChange={nested("directCosts", "cloud")} min={0} />
              <NumberField id="ec-da" label="Datos" value={a.directCosts.data} onChange={nested("directCosts", "data")} min={0} />
              <NumberField id="ec-li" label="Licencias" value={a.directCosts.licenses} onChange={nested("directCosts", "licenses")} min={0} />
              <NumberField id="ec-su" label="Soporte" value={a.directCosts.support} onChange={nested("directCosts", "support")} min={0} />
            </fieldset>
            <fieldset className="grid grid-cols-2 gap-2 md:grid-cols-3"><legend className="mb-1 text-[10px] uppercase tracking-wider text-sky">Gastos operativos (anual)</legend>
              <NumberField id="ec-pe" label="Personal" value={a.operatingExpenses.personnel} onChange={nested("operatingExpenses", "personnel")} min={0} />
              <NumberField id="ec-sa" label="Ventas" value={a.operatingExpenses.sales} onChange={nested("operatingExpenses", "sales")} min={0} />
              <NumberField id="ec-co" label="Cumplimiento" value={a.operatingExpenses.compliance} onChange={nested("operatingExpenses", "compliance")} min={0} />
            </fieldset>
            <fieldset className="grid grid-cols-2 gap-2 md:grid-cols-5"><legend className="mb-1 text-[10px] uppercase tracking-wider text-sky">Unit economics y otros</legend>
              <NumberField id="ec-cac" label="CAC" value={a.cac} onChange={num("cac")} min={0} />
              <NumberField id="ec-ch" label="Churn mensual" suffix="0–1" value={a.monthlyChurn} step={0.005} onChange={num("monthlyChurn")} min={0} max={1} />
              <NumberField id="ec-gmv" label="GMV" help="No es ingreso" value={a.gmv} onChange={num("gmv")} min={0} />
              <NumberField id="ec-ig" label="Ingreso intragrupo" help="Se elimina al consolidar" value={a.intragroupRevenue} onChange={num("intragroupRevenue")} min={0} />
              <NumberField id="ec-cash" label="Caja disponible" value={a.cashOnHand} onChange={num("cashOnHand")} min={0} />
            </fieldset>
          </div>
        </Card>
        <Card title={`Resultados · ${name(selected)}`}>
          {current.error ? <Callout tone="bad" title="Entrada inválida">{current.error}</Callout> : current.out && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <Stat label="Clientes pagadores" value={fmtNum(current.out.payingCustomers)} hint="≠ usuarios" />
                <Stat label="Ingresos (12 m)" value={fmtMoney(current.out.revenue)} />
                <Stat label="MRR" value={fmtMoney(current.out.mrr)} hint="solo recurrente" />
                <Stat label="ARR" value={fmtMoney(current.out.arr)} />
                <Stat label="Margen bruto" value={fmtPct(current.out.grossMargin)} hint="(ingresos − costos directos) / ingresos" />
                <Stat label="EBITDA" value={fmtMoney(current.out.ebitda)} tone={current.out.ebitda < 0 ? "bad" : undefined} />
                <Stat label="LTV" value={fmtMoney(current.out.ltv)} />
                <Stat label="LTV / CAC" value={fmtNum(current.out.ltvToCac, 2)} />
                <Stat label="CAC payback" value={current.out.cacPaybackMonths === null ? "—" : `${fmtNum(current.out.cacPaybackMonths, 1)} m`} />
                <Stat label="Runway" value={current.out.runwayMonths === null ? "—" : `${fmtNum(current.out.runwayMonths, 1)} m`} hint={current.out.monthlyBurn > 0 ? `burn ${fmtMoney(current.out.monthlyBurn)}/m` : "sin burn"} />
                <Stat label="GMV (separado)" value={fmtMoney(current.out.gmv)} hint="no suma a ingresos" />
                <Stat label="No recurrente" value={fmtMoney(current.out.nonRecurringRevenue)} hint="implementación + servicios" />
              </div>
              <p className="mt-3 text-[10px] text-muted">Todas las cifras son SIMULATED a partir de supuestos capturados. Moneda: la de captura (mostrada como MXN).</p>
            </>
          )}
        </Card>
      </div>

      <Card title={`Consolidado (${captured.length} ventures con supuestos · escenario ${scenario})`}>
        {captured.length === 0 ? <p className="text-xs text-muted">Sin supuestos capturados. Nada que consolidar.</p> : (
          <>
            <DataTable head={["Venture", "Ingresos", "ARR", "Margen bruto", "EBITDA", "LTV/CAC", "GMV", "Etiqueta"]} rows={rows.map((r) => [name(r.id), r.out ? fmtMoney(r.out.revenue) : r.error, fmtMoney(r.out?.arr), fmtPct(r.out?.grossMargin), fmtMoney(r.out?.ebitda), fmtNum(r.out?.ltvToCac, 2), fmtMoney(r.out?.gmv), <Badge key="l" tone="SIMULATED">{simulatedIds.includes(r.id) ? "SIMULATED (ejemplo)" : "SIMULATED (usuario)"}</Badge>])} />
            {consolidated.error ? <div className="mt-3"><Callout tone="bad">{consolidated.error}</Callout></div> : consolidated.c && (
              <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-7">
                <Stat label="Ingresos consolidados" value={fmtMoney(consolidated.c.revenue)} />
                <Stat label="Intragrupo eliminado" value={fmtMoney(consolidated.c.intragroupEliminated)} />
                <Stat label="ARR consolidado" value={fmtMoney(consolidated.c.arr)} />
                <Stat label="Margen bruto" value={fmtPct(consolidated.c.grossMargin)} />
                <Stat label="Opex" value={fmtMoney(consolidated.c.operatingExpenses)} />
                <Stat label="EBITDA" value={fmtMoney(consolidated.c.ebitda)} tone={consolidated.c.ebitda < 0 ? "bad" : undefined} />
                <Stat label="GMV (separado)" value={fmtMoney(consolidated.c.gmv)} />
              </div>
            )}
          </>
        )}
      </Card>

      <Card title="Net Dollar Retention (calculadora)">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          <NumberField id="ndr-s" label="MRR inicial" value={ndr.start} onChange={(v) => setNdr((n) => ({ ...n, start: v }))} min={0} />
          <NumberField id="ndr-e" label="Expansión" value={ndr.expansion} onChange={(v) => setNdr((n) => ({ ...n, expansion: v }))} min={0} />
          <NumberField id="ndr-c" label="Contracción" value={ndr.contraction} onChange={(v) => setNdr((n) => ({ ...n, contraction: v }))} min={0} />
          <NumberField id="ndr-ch" label="Churn" value={ndr.churned} onChange={(v) => setNdr((n) => ({ ...n, churned: v }))} min={0} />
          <Stat label="NDR" value={fmtPct(ndrValue)} />
        </div>
      </Card>
    </div>
  );
}
