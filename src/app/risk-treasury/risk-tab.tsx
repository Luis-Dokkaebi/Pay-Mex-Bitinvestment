"use client";

import { useMemo, useState } from "react";
import { demoUniverseSeries, DEMO_UPDATED_AT } from "@/lib/demo-data";
import { drawdown, historicalCVaR, historicalVaR, parametricVaR, simpleReturns, annualizedVolatility } from "@/lib/stats";
import { fmtPct } from "@/lib/format";
import { ChartFrame, Histogram, LineChart } from "@/components/charts";
import { Badge, Button, Callout, Card, DataTable, NumberField, SelectField, Stat } from "@/components/ui";
import { useApp } from "@/components/providers";

export function RiskTab() {
  const { log } = useApp();
  const universe = useMemo(() => demoUniverseSeries(), []);
  const ids = Object.keys(universe);
  const [asset, setAsset] = useState(ids[0]);
  const [conf, setConf] = useState<"0.95" | "0.99">("0.95");
  const [varLimit, setVarLimit] = useState(0.02);
  const [ddLimit, setDdLimit] = useState(0.15);
  const s = universe[asset];
  const r = useMemo(() => simpleReturns(s.prices), [s]);
  const c = Number(conf);
  const hv = historicalVaR(r, c);
  const cv = historicalCVaR(r, c);
  const pv = parametricVaR(r, c);
  const dd = drawdown(s.prices);
  const vol = annualizedVolatility(r);
  const breaches = [
    { metric: `VaR histórico ${conf}`, value: hv, limit: varLimit, breach: hv > varLimit },
    { metric: "Max drawdown", value: dd.maxDrawdown, limit: ddLimit, breach: dd.maxDrawdown > ddLimit },
  ];
  const limitsValid = varLimit > 0 && varLimit < 1 && ddLimit > 0 && ddLimit < 1;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <SelectField id="rk-asset" label="Posición (DEMO)" value={asset} options={ids.map((id) => ({ value: id, label: universe[id].label }))} onChange={setAsset} />
        <SelectField id="rk-conf" label="Confianza" value={conf} options={["0.95", "0.99"] as const} onChange={setConf} />
        <NumberField id="rk-vl" label="Límite VaR (1 paso)" suffix="fracción" value={varLimit} step={0.005} onChange={setVarLimit} min={0} max={1} />
        <NumberField id="rk-dl" label="Límite drawdown" suffix="fracción" value={ddLimit} step={0.01} onChange={setDdLimit} min={0} max={1} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="VaR histórico" value={fmtPct(hv, 2)} hint="pérdida 1 paso" />
        <Stat label="VaR paramétrico" value={fmtPct(pv, 2)} hint="supuesto gaussiano" />
        <Stat label="CVaR / ES" value={fmtPct(cv, 2)} hint="pérdida media en cola" />
        <Stat label="Max drawdown" value={fmtPct(dd.maxDrawdown)} tone={dd.maxDrawdown > ddLimit ? "bad" : undefined} />
        <Stat label="Volatilidad anual" value={fmtPct(vol)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartFrame title="Distribución de retornos y umbral VaR" meta={{ source: `Generador sintético seed ${s.seed}`, period: `${r.length} retornos`, unit: "Retorno por paso", updatedAt: DEMO_UPDATED_AT, demo: true }}>
          <Histogram values={r} format={(v) => `${(v * 100).toFixed(1)}%`} markers={[{ value: -hv, label: `VaR ${conf}` }]} />
        </ChartFrame>
        <ChartFrame title="Drawdown desde máximo" meta={{ source: `Generador sintético seed ${s.seed}`, period: `${s.prices.length} pasos`, unit: "% desde máximo", updatedAt: DEMO_UPDATED_AT, demo: true }}>
          <LineChart series={[{ name: "Drawdown", values: dd.series }]} yFormat={(v) => `${(v * 100).toFixed(0)}%`} height={180} zeroLine xLabel={(i) => `t=${i}`} />
        </ChartFrame>
      </div>
      <Card title="Límites y alertas" actions={<Button variant="ghost" disabled={!limitsValid} onClick={() => breaches.filter((b) => b.breach).forEach((b) => log({ module: "Risk", action: "BREACH REGISTRADO", detail: `${b.metric}: ${fmtPct(b.value, 2)} > límite ${fmtPct(b.limit, 2)} · ${s.label} (DEMO)` }))}>Registrar breaches en auditoría</Button>}>
        {!limitsValid && <Callout tone="bad">Los límites deben estar entre 0 y 1.</Callout>}
        <DataTable head={["Métrica", "Valor", "Límite", "Estado"]} rows={breaches.map((b) => [b.metric, fmtPct(b.value, 2), fmtPct(b.limit, 2), <Badge key="b" tone={b.breach ? "ALTO" : "BAJO"}>{b.breach ? "⚠ BREACH" : "✓ DENTRO"}</Badge>])} />
        <p className="mt-2 text-[10px] text-muted">Metodología: VaR histórico por cuantil interpolado; paramétrico gaussiano; CVaR = media de la cola ≤ VaR. Los modelos pueden subestimar colas.</p>
      </Card>
    </div>
  );
}
