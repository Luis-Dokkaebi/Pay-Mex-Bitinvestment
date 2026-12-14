"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, EvidenceBadge, NumberField, Section, Stat, Warning } from "@/components/ui";
import { mxn } from "@/lib/format";
import { simulateFx } from "@/lib/montecarlo";

const LABS = [
  { code: "A", name: "Quant Research OS", desc: "Backtesting reproducible, registro de hipótesis, comparación de estrategias y métricas de riesgo.", edge: "Acelerar investigación y documentar experimentos." },
  { code: "B", name: "Tensor Intelligence", desc: "X[activo, factor, tiempo, mercado]: PCA, CP/Tucker, regresión tensorial, factores latentes.", edge: "Detectar estructuras multidimensionales no evidentes." },
  { code: "C", name: "Regime Detection", desc: "HMM, Markov Switching, GARCH/EWMA, Kalman, modelos bayesianos, cambios estructurales.", edge: "Ajustar límites de exposición según régimen." },
  { code: "D", name: "FX Shield", desc: "Volatilidad cambiaria, Monte Carlo, exposición por moneda y vencimiento.", edge: "Conectar investigación cuantitativa con riesgo real de comercio." },
  { code: "E", name: "Microstructure & Execution", desc: "Order book, spread, slippage, market impact, VWAP, implementation shortfall.", edge: "Medir y optimizar calidad de ejecución. Sin HFT afirmado." },
  { code: "F", name: "Treasury Intelligence", desc: "Pronóstico de liquidez, conciliación, vencimientos, capital de trabajo.", edge: "Visibilidad y control financiero." },
  { code: "G", name: "Evolution Engine", desc: "Agentes que investigan, documentan hipótesis, ejecutan pruebas y supervisan procesos.", edge: "Automatización con trazabilidad y permisos." },
];

const ALPHA_GATES = [
  "Pruebas fuera de muestra",
  "Controles contra look-ahead bias y data leakage",
  "Costos de transacción y slippage",
  "Robustez y sensibilidad",
  "Paper trading",
  "Controles de riesgo y revisión independiente",
];

export function QuantLab() {
  const [spot, setSpot] = useState(18.5);
  const [vol, setVol] = useState(12);
  const [days, setDays] = useState(90);
  const [payable, setPayable] = useState(1_000_000);

  const sim = useMemo(
    () =>
      simulateFx({
        spot,
        volatility: vol / 100,
        drift: 0,
        horizonDays: Math.max(1, days),
        payableUsd: payable,
        paths: 3_000,
        steps: 30,
        seed: 42,
      }),
    [spot, vol, days, payable],
  );

  return (
    <Section
      id="quant-lab"
      index={4}
      kicker="BitInvestment Quant Lab"
      title="Laboratorios propuestos de investigación y riesgo"
      intro="Matemáticas como herramientas verificables, no como decoración. Inspiración limitada a metodologías públicas; no se replican algoritmos privados de ninguna firma."
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LABS.map((l) => (
          <Card key={l.code} className="flex flex-col">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-sm font-black text-sky-brand">
              {l.code}
            </span>
            <p className="mt-3 font-bold text-navy-900">{l.name}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{l.desc}</p>
            <p className="mt-auto pt-3 text-xs font-medium text-sky-700">Ventaja potencial: {l.edge}</p>
          </Card>
        ))}
        <Card className="border-navy-800! bg-navy-900! text-white sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-brand">Puertas antes de afirmar alpha</p>
          <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
            {ALPHA_GATES.map((g) => (
              <li key={g} className="flex gap-2">
                <span className="text-sky-brand" aria-hidden>☐</span>
                {g}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">Demo interactiva · Lab D</p>
            <h3 className="text-lg font-bold text-navy-900">FX Shield: Monte Carlo de una cuenta por pagar en USD</h3>
          </div>
          <EvidenceBadge kind="prototipo" />
        </div>
        <div className="mt-4 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[260px_1fr]">
          <div className="space-y-3">
            <NumberField label="Tipo de cambio spot" suffix="MXN/USD" value={spot} step={0.1} onChange={setSpot} />
            <NumberField label="Volatilidad anual" suffix="%" value={vol} step={0.5} max={200} onChange={setVol} />
            <NumberField label="Días al pago" suffix="días" value={days} min={1} max={730} onChange={setDays} />
            <NumberField label="Monto a pagar" suffix="USD" value={payable} step={10_000} onChange={setPayable} />
            <p className="text-[11px] leading-relaxed text-slate-500">
              Captura el tipo de cambio vigente; el valor inicial es solo ilustrativo. Modelo GBM sin drift, 3,000
              trayectorias, semilla fija.
            </p>
          </div>
          <div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat label="Costo presupuestado" value={mxn(sim.budgetCostMxn)} />
              <Stat label="Costo esperado" value={mxn(sim.expectedCostMxn)} />
              <Stat label="VaR 95%" value={mxn(sim.var95Mxn)} hint="Sobre costo esperado" isAccent />
              <Stat label="CVaR 95%" value={mxn(sim.cvar95Mxn)} hint="Promedio de la cola" isAccent />
            </div>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sim.fan} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} unit="d" />
                  <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} width={48} tickFormatter={(v: number) => v.toFixed(1)} />
                  <Tooltip formatter={(v) => (typeof v === "number" ? v.toFixed(3) : String(v))} labelFormatter={(d) => `Día ${d}`} />
                  <Area dataKey="p95" stroke="#0b1f3a" fill="#38bdf8" fillOpacity={0.18} name="Percentil 95" />
                  <Area dataKey="p05" stroke="#0b1f3a" fill="#ffffff" fillOpacity={1} name="Percentil 5" />
                  <Line dataKey="p50" stroke="#0284c7" strokeWidth={2} dot={false} name="Mediana" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <Warning>
            Simulación sintética para análisis de sensibilidad. No es pronóstico, no es una cobertura y no constituye
            recomendación de inversión. Las coberturas reales se contratan con contrapartes autorizadas.
          </Warning>
        </div>
      </Card>
    </Section>
  );
}
