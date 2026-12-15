"use client";

import { useMemo, useState } from "react";
import { simulateExecution, uShapedProfile, type ExecutionAlgo } from "@/lib/execution";
import { createRng, normal } from "@/lib/random";
import { fmtBps, fmtNum } from "@/lib/format";
import { DEMO_UPDATED_AT } from "@/lib/demo-data";
import { BarChart, ChartFrame } from "../charts";
import { Callout, Card, DataTable, NumberField, SelectField } from "../ui";

const ALGOS: ExecutionAlgo[] = ["TWAP", "VWAP", "POV"];

export function ExecutionPanel() {
  const [qty, setQty] = useState(5000);
  const [buckets, setBuckets] = useState(13);
  const [participation, setParticipation] = useState(0.1);
  const [impact, setImpact] = useState(25);
  const [spread, setSpread] = useState(6);
  const [algo, setAlgo] = useState<ExecutionAlgo>("VWAP");

  const valid = qty > 0 && Number.isInteger(buckets) && buckets >= 2 && buckets <= 78 && participation > 0 && participation <= 0.5 && impact >= 0 && spread >= 0;
  const market = useMemo(() => {
    if (!valid) return null;
    const rng = createRng(99);
    const volumeProfile = uShapedProfile(buckets, 2000);
    let p = 100;
    const prices = volumeProfile.map(() => (p *= 1 + 0.0008 * normal(rng)));
    return { volumeProfile, prices };
  }, [buckets, valid]);

  const results = useMemo(() => {
    if (!market) return [];
    return ALGOS.map((a) => ({ algo: a, r: simulateExecution({ algo: a, orderQty: qty, buckets, participation, impactCoeffBps: impact, spreadBps: spread, arrivalPrice: 100, ...market }) }));
  }, [market, qty, buckets, participation, impact, spread]);
  const selected = results.find((x) => x.algo === algo);

  return (
    <div className="space-y-4">
      <Callout tone="warn" title="Ejecución real DESACTIVADA">Simulación de calendarios sobre mercado sintético. No existe conexión a broker / OMS. Toda ejecución real permanece deshabilitada hasta autorización y controles.</Callout>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <NumberField id="ex-qty" label="Cantidad (compra)" value={qty} onChange={setQty} min={1} />
        <NumberField id="ex-b" label="Ventanas" value={buckets} onChange={setBuckets} min={2} max={78} />
        <NumberField id="ex-p" label="Participación POV" value={participation} step={0.01} onChange={setParticipation} min={0.01} max={0.5} />
        <NumberField id="ex-i" label="Coef. impacto" suffix="bps" value={impact} onChange={setImpact} min={0} />
        <NumberField id="ex-s" label="Spread" suffix="bps" value={spread} onChange={setSpread} min={0} />
        <SelectField id="ex-a" label="Detalle de algoritmo" value={algo} options={ALGOS} onChange={setAlgo} />
      </div>
      {!valid ? <Callout tone="bad">Revisa los parámetros (ventanas 2–78, participación 0.01–0.5).</Callout> : (
        <>
          <DataTable
            head={["Algoritmo", "Precio promedio", "Benchmark VWAP", "Implementation shortfall", "vs VWAP", "No ejecutado"]}
            rows={results.map(({ algo: a, r }) => [a, fmtNum(r.avgPrice, 4), fmtNum(r.vwapBenchmark, 4), fmtBps(r.implementationShortfallBps), fmtBps(r.vsVwapBps), fmtNum(r.unfilledQty)])}
            caption="Precio de llegada: 100.0000 (sintético). Costos = medio spread + impacto raíz cuadrada."
          />
          {selected && (
            <div className="grid gap-4 lg:grid-cols-2">
              <ChartFrame title={`Calendario ${algo}: cantidad por ventana`} meta={{ source: "Simulador interno", period: `${buckets} ventanas intradía`, unit: "Unidades", updatedAt: DEMO_UPDATED_AT, demo: true }}>
                <div className="pb-3"><BarChart data={selected.r.schedule.map((q, i) => ({ label: `Ventana ${i + 1}`, value: q }))} format={(v) => fmtNum(v)} /></div>
              </ChartFrame>
              <Card title="Microestructura (sintética)">
                <DataTable head={["Ventana", "Volumen mercado", "Precio", "% participación", "Precio fill"]} rows={selected.r.schedule.map((q, i) => [i + 1, fmtNum(market!.volumeProfile[i]), fmtNum(market!.prices[i], 3), `${fmtNum((q / market!.volumeProfile[i]) * 100, 1)}%`, fmtNum(selected.r.fillPrices[i], 3)])} />
                <p className="mt-2 text-[10px] text-muted">Sin afirmaciones HFT: no hay infraestructura de baja latencia ni datos de order book conectados.</p>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
