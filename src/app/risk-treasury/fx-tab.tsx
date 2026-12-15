"use client";

import { useMemo, useState } from "react";
import { fxSensitivity, netExposure, simulateFx, validateFxInput, type FxExposure, type FxSimulationInput } from "@/lib/fx";
import { fmtMoney, fmtNum } from "@/lib/format";
import { ChartFrame, Histogram } from "@/components/charts";
import { Button, Callout, Card, DataTable, NumberField, Stat, TextField } from "@/components/ui";

const SIM_EXPOSURES: FxExposure[] = [
  { id: "e1", currency: "USD", amount: -50000, maturityDays: 30 },
  { id: "e2", currency: "USD", amount: -30000, maturityDays: 90 },
  { id: "e3", currency: "USD", amount: 20000, maturityDays: 60 },
];

export function FxTab() {
  const [exposures, setExposures] = useState<FxExposure[]>([]);
  const [amount, setAmount] = useState(0);
  const [days, setDays] = useState(30);
  const [currency, setCurrency] = useState("USD");
  const [sim, setSim] = useState<FxSimulationInput>({ spot: 18, annualVol: 0.12, annualDrift: 0, horizonDays: 90, paths: 4000, seed: 7, hedgeRatio: 0, forwardRate: 18.3 });
  const net = netExposure(exposures);
  const errors = validateFxInput(sim);
  const result = useMemo(() => (errors.length === 0 && net !== 0 ? simulateFx(net, sim) : null), [net, sim, errors.length]);
  const set = (k: keyof FxSimulationInput) => (v: number) => setSim((s) => ({ ...s, [k]: v }));

  const add = () => {
    if (amount === 0 || days < 1 || currency.trim().length !== 3) return;
    setExposures((e) => [...e, { id: `e${Date.now()}`, currency: currency.trim().toUpperCase(), amount, maturityDays: days }]);
    setAmount(0);
  };

  return (
    <div className="space-y-4">
      <Callout tone="warn" title="FX Shield">Simulación de exposición y coberturas. No ejecuta coberturas ni garantiza protección. Cualquier cobertura real se coordina solo con contrapartes autorizadas.</Callout>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Exposiciones (moneda extranjera)" actions={<div className="flex gap-2"><Button variant="ghost" onClick={() => setExposures(SIM_EXPOSURES)}>Ejemplo SIMULATED</Button><Button variant="ghost" onClick={() => setExposures([])}>Limpiar</Button></div>}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <TextField id="fx-cur" label="Moneda (ISO)" value={currency} onChange={setCurrency} />
            <NumberField id="fx-amt" label="Monto (+cobro / −pago)" value={amount} onChange={setAmount} />
            <NumberField id="fx-days" label="Vencimiento" suffix="días" value={days} onChange={setDays} min={1} />
            <div className="flex items-end"><Button onClick={add} disabled={amount === 0 || currency.trim().length !== 3}>Agregar</Button></div>
          </div>
          <div className="mt-3">
            {exposures.length === 0 ? <p className="text-xs text-muted">Sin exposiciones capturadas.</p> : (
              <DataTable head={["Moneda", "Monto", "Vencimiento", ""]} rows={exposures.map((e) => [e.currency, fmtNum(e.amount), `${e.maturityDays} d`, <Button key="d" variant="danger" onClick={() => setExposures((x) => x.filter((y) => y.id !== e.id))}>Quitar</Button>])} />
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Stat label="Exposición neta" value={fmtNum(net)} hint={net < 0 ? "corta en moneda extranjera" : net > 0 ? "larga en moneda extranjera" : "sin exposición"} />
            <Stat label="Valor a spot" value={fmtMoney(net * sim.spot)} />
          </div>
        </Card>
        <Card title="Parámetros Monte Carlo (GBM)">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <NumberField id="fx-spot" label="Spot" value={sim.spot} step={0.01} onChange={set("spot")} min={0} />
            <NumberField id="fx-vol" label="Vol anual" value={sim.annualVol} step={0.01} onChange={set("annualVol")} min={0} max={2} />
            <NumberField id="fx-h" label="Horizonte" suffix="días" value={sim.horizonDays} onChange={set("horizonDays")} min={1} max={730} />
            <NumberField id="fx-p" label="Trayectorias" value={sim.paths} step={500} onChange={set("paths")} min={100} max={20000} />
            <NumberField id="fx-hr" label="Ratio cobertura" suffix="0–1" value={sim.hedgeRatio} step={0.1} onChange={set("hedgeRatio")} min={0} max={1} />
            <NumberField id="fx-fwd" label="Forward simulado" value={sim.forwardRate} step={0.01} onChange={set("forwardRate")} min={0} />
          </div>
          {errors.length > 0 && <div className="mt-2"><Callout tone="bad">{errors.join(" · ")}</Callout></div>}
          <div className="mt-3">
            <DataTable head={["Choque FX", "P&L local"]} rows={fxSensitivity(net, sim.spot, [-0.1, -0.05, 0.05, 0.1]).map((x) => [`${x.shock > 0 ? "+" : ""}${x.shock * 100}%`, fmtMoney(x.pnl)])} caption="Sensibilidad lineal instantánea" />
          </div>
        </Card>
      </div>
      {result ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="VaR 95% sin cobertura" value={fmtMoney(result.varUnhedged)} />
            <Stat label="CVaR 95% sin cobertura" value={fmtMoney(result.cvarUnhedged)} />
            <Stat label="VaR 95% con cobertura sim." value={fmtMoney(result.varHedged)} />
            <Stat label="Tipo de cambio p5 / p50 / p95" value={`${fmtNum(result.percentiles.p5, 2)} / ${fmtNum(result.percentiles.p50, 2)} / ${fmtNum(result.percentiles.p95, 2)}`} />
          </div>
          <ChartFrame title="Distribución de P&L sin cobertura" meta={{ source: `Monte Carlo GBM seed ${sim.seed}`, period: `Horizonte ${sim.horizonDays} días`, unit: "MXN", updatedAt: new Date().toISOString().slice(0, 10), demo: true }}>
            <Histogram values={result.pnlUnhedged} format={(v) => fmtNum(v)} markers={[{ value: -result.varUnhedged, label: "VaR 95%" }]} />
          </ChartFrame>
        </>
      ) : (
        <Card title="Resultados"><p className="text-xs text-muted">Agrega al menos una exposición para simular escenarios.</p></Card>
      )}
    </div>
  );
}
