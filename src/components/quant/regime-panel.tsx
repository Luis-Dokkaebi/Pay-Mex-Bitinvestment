"use client";

import { useMemo, useState } from "react";
import { classifyVolRegimes, cusumChangePoints, regimeClassificationQuality } from "@/lib/regime";
import { ewmaVolatility, simpleReturns } from "@/lib/stats";
import { DEMO_UPDATED_AT, type DemoSeries } from "@/lib/demo-data";
import { fmtNum, fmtPct } from "@/lib/format";
import { ChartFrame, LineChart } from "../charts";
import { Callout, Card, NumberField, SelectField, Stat } from "../ui";

export function RegimePanel({ universe }: { universe: Record<string, DemoSeries> }) {
  const ids = Object.keys(universe);
  const [asset, setAsset] = useState(ids[0]);
  const [win, setWin] = useState(20);
  const [mult, setMult] = useState(1.25);
  const s = universe[asset];
  const returns = useMemo(() => simpleReturns(s.prices), [s]);
  const valid = win >= 5 && win <= 120 && mult >= 1 && mult <= 3;
  const regimes = useMemo(() => (valid ? classifyVolRegimes(returns, win, mult) : null), [returns, win, mult, valid]);
  const cps = useMemo(() => cusumChangePoints(returns), [returns]);
  const ewma = useMemo(() => ewmaVolatility(returns).map((v) => v * Math.sqrt(252)), [returns]);
  const truth = s.trueRegimes.slice(1);
  const quality = regimes ? regimeClassificationQuality(regimes.states, truth) : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-4">
        <SelectField id="rg-asset" label="Dataset (DEMO)" value={asset} options={ids.map((id) => ({ value: id, label: universe[id].label }))} onChange={setAsset} />
        <NumberField id="rg-win" label="Ventana vol" suffix="pasos" value={win} onChange={setWin} min={5} max={120} />
        <NumberField id="rg-mult" label="Multiplicador umbral" value={mult} step={0.05} onChange={setMult} min={1} max={3} />
        <div className="flex items-end"><Callout title="Modelo">Clasificador por volatilidad + CUSUM. HMM / Markov switching / Kalman: IN DEVELOPMENT.</Callout></div>
      </div>
      {!valid && <Callout tone="bad">Ventana 5–120 y multiplicador 1–3.</Callout>}
      {quality && (
        <div className="grid gap-3 sm:grid-cols-4">
          <Stat label="Exactitud vs verdad sintética" value={fmtPct(quality.accuracy)} hint={`${quality.evaluated} pasos evaluados`} />
          <Stat label="Tasa falsos positivos" value={fmtPct(quality.falsePositiveRate)} />
          <Stat label="Tasa verdaderos positivos" value={fmtPct(quality.truePositiveRate)} />
          <Stat label="Change points (CUSUM)" value={fmtNum(cps.length)} />
        </div>
      )}
      <ChartFrame title="Precio y régimen detectado (sombreado = estrés)" meta={{ source: `Generador sintético seed ${s.seed}`, period: `${s.prices.length} pasos`, unit: s.unit, updatedAt: DEMO_UPDATED_AT, demo: true }}>
        <LineChart series={[{ name: s.label, values: s.prices.slice(1) }]} shade={regimes?.states.map((x) => x === 1) ?? []} shadeLabel="Régimen estrés detectado" xLabel={(i) => `t=${i + 1}`} />
      </ChartFrame>
      <ChartFrame title="Volatilidad anualizada EWMA (λ = 0.94)" meta={{ source: "Cálculo interno sobre datos DEMO", period: `${returns.length} retornos`, unit: "Volatilidad anualizada", updatedAt: DEMO_UPDATED_AT, demo: true }}>
        <LineChart series={[{ name: "EWMA vol", values: ewma }]} yFormat={(v) => `${(v * 100).toFixed(0)}%`} xLabel={(i) => `t=${i + 1}`} height={160} />
      </ChartFrame>
      <Card title="Puntos de cambio CUSUM">
        <p className="num text-xs text-ink/90">{cps.length ? cps.map((c) => `t=${c + 1}`).join(" · ") : "Ninguno detectado."}</p>
        <p className="mt-2 text-[10px] text-muted">Estados y puntos de cambio calculados solo con información disponible en cada paso (sin look-ahead). La verdad sintética existe únicamente porque los datos son simulados.</p>
      </Card>
    </div>
  );
}
