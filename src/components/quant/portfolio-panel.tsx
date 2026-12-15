"use client";

import { useMemo, useState } from "react";
import { applyStress, equalWeights, herfindahl, inverseVolWeights, portfolioReturns, type StressScenario } from "@/lib/portfolio";
import { cumulativeEquity, correlation, drawdown, historicalCVaR, historicalVaR, simpleReturns, annualizedVolatility } from "@/lib/stats";
import { DEMO_UPDATED_AT, type DemoSeries } from "@/lib/demo-data";
import { fmtNum, fmtPct } from "@/lib/format";
import { ChartFrame, LineChart } from "../charts";
import { Callout, Card, DataTable, NumberField } from "../ui";

const SCENARIOS: StressScenario[] = [
  { id: "risk-off", name: "Risk-off hipotético", shocks: { "DEMO-EQ": -0.15, "DEMO-FX": 0.08, "DEMO-RATE": 0.02, "DEMO-CMDTY": -0.12 } },
  { id: "inflation", name: "Choque inflacionario hipotético", shocks: { "DEMO-EQ": -0.07, "DEMO-FX": 0.03, "DEMO-RATE": -0.05, "DEMO-CMDTY": 0.1 } },
  { id: "fx", name: "Depreciación cambiaria hipotética", shocks: { "DEMO-EQ": -0.03, "DEMO-FX": 0.12, "DEMO-RATE": -0.01, "DEMO-CMDTY": 0.02 } },
];

export function PortfolioPanel({ universe }: { universe: Record<string, DemoSeries> }) {
  const ids = Object.keys(universe);
  const [minW, setMinW] = useState(0.05);
  const [maxW, setMaxW] = useState(0.5);
  const rets = useMemo(() => ids.map((id) => simpleReturns(universe[id].prices)), [ids, universe]);

  const alloc = useMemo(() => {
    try {
      return { weights: inverseVolWeights(rets, { minWeight: minW, maxWeight: maxW }), error: null as string | null };
    } catch (e) {
      return { weights: null, error: e instanceof Error ? e.message : "Error de optimización" };
    }
  }, [rets, minW, maxW]);

  const eq = equalWeights(ids.length);
  const metrics = (w: number[]) => {
    const r = portfolioReturns(rets, w);
    const curve = cumulativeEquity(r);
    return { r, curve, vol: annualizedVolatility(r), dd: drawdown(curve).maxDrawdown, var95: historicalVaR(r), cvar95: historicalCVaR(r), hhi: herfindahl(w) };
  };
  const mEq = metrics(eq);
  const mRp = alloc.weights ? metrics(alloc.weights) : null;

  return (
    <div className="space-y-4">
      <Callout tone="warn">Simulación con datos DEMO. No es recomendación personalizada ni resultado real.</Callout>
      <div className="grid gap-3 sm:grid-cols-4">
        <NumberField id="pf-min" label="Peso mínimo" value={minW} step={0.01} onChange={setMinW} min={0} max={1} />
        <NumberField id="pf-max" label="Peso máximo" value={maxW} step={0.01} onChange={setMaxW} min={0} max={1} />
      </div>
      {alloc.error && <Callout tone="bad" title="Restricciones">{alloc.error}</Callout>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Pesos y métricas (risk parity naive vs equal weight)">
          <DataTable head={["Activo", "Equal", "Inverse-vol"]} rows={ids.map((id, i) => [universe[id].label, fmtPct(eq[i]), alloc.weights ? fmtPct(alloc.weights[i]) : "—"])} />
          <div className="mt-3">
            <DataTable head={["Métrica", "Equal", "Inverse-vol"]} rows={[
              ["Volatilidad anual", fmtPct(mEq.vol), fmtPct(mRp?.vol)],
              ["Max drawdown", fmtPct(mEq.dd), fmtPct(mRp?.dd)],
              ["VaR 95% (1 paso)", fmtPct(mEq.var95, 2), fmtPct(mRp?.var95, 2)],
              ["CVaR 95% (1 paso)", fmtPct(mEq.cvar95, 2), fmtPct(mRp?.cvar95, 2)],
              ["Concentración HHI", fmtNum(mEq.hhi, 3), fmtNum(mRp?.hhi, 3)],
            ]} />
          </div>
        </Card>
        <Card title="Matriz de correlación (retornos DEMO)">
          <DataTable head={["", ...ids]} rows={ids.map((a, i) => [a, ...ids.map((_, j) => fmtNum(correlation(rets[i], rets[j]), 2))])} />
          <div className="mt-3">
            <DataTable head={["Escenario de estrés", "Equal", "Inverse-vol"]} rows={SCENARIOS.map((s) => [s.name, fmtPct(applyStress(ids, eq, s)), alloc.weights ? fmtPct(applyStress(ids, alloc.weights, s)) : "—"])} caption="Choques instantáneos HYPOTHESIS, no calibrados a eventos reales." />
          </div>
        </Card>
      </div>
      <ChartFrame title="Curva simulada de portafolio" meta={{ source: "Datos DEMO · pesos estáticos sin rebalanceo", period: `${mEq.curve.length} pasos`, unit: "Índice (base 1.0)", updatedAt: DEMO_UPDATED_AT, demo: true }}>
        <LineChart series={[{ name: "Equal weight", values: mEq.curve }, ...(mRp ? [{ name: "Inverse-vol", values: mRp.curve }] : [])]} xLabel={(i) => `t=${i}`} />
      </ChartFrame>
    </div>
  );
}
