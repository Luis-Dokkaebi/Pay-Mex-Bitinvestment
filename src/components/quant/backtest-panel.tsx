"use client";

import { useMemo, useState } from "react";
import { runMaCrossoverBacktest, validateBacktestParams, walkForward, averageOosSharpe, type BacktestParams, type BacktestResult } from "@/lib/backtest";
import { DEMO_UPDATED_AT, type DemoSeries } from "@/lib/demo-data";
import { fmtNum, fmtPct } from "@/lib/format";
import { ChartFrame, LineChart } from "../charts";
import { Button, Callout, Card, DataTable, NumberField, SelectField, TextField } from "../ui";
import { useApp } from "../providers";

interface Experiment {
  id: string;
  createdAt: string;
  hypothesis: string;
  methodology: string;
  dataset: string;
  code: string;
  params: BacktestParams;
  isSharpe: number;
  oosSharpe: number;
  oosMaxDd: number;
  status: "HYPOTHESIS";
}

const DEFAULT_PARAMS: BacktestParams = { fast: 20, slow: 80, costBps: 5, slippageBps: 3, oosFraction: 0.3 };

export function BacktestPanel({ universe }: { universe: Record<string, DemoSeries> }) {
  const { log } = useApp();
  const ids = Object.keys(universe);
  const [asset, setAsset] = useState(ids[0]);
  const [params, setParams] = useState<BacktestParams>(DEFAULT_PARAMS);
  const [hypothesis, setHypothesis] = useState("Tendencia de mediano plazo persiste en el activo DEMO después de costos.");
  const [experiments, setExperiments] = useState<Experiment[]>([]);

  const prices = universe[asset].prices;
  const errors = validateBacktestParams(params, prices.length);
  const result: BacktestResult | null = useMemo(() => (errors.length === 0 ? runMaCrossoverBacktest(prices, params) : null), [prices, params, errors.length]);
  const buyHold = useMemo(() => prices.map((p) => p / prices[0]), [prices]);
  const wf = useMemo(() => {
    if (errors.length > 0) return [];
    try {
      return walkForward(prices, [{ fast: 10, slow: 40 }, { fast: 20, slow: 80 }, { fast: 30, slow: 120 }], 4, params.costBps + params.slippageBps);
    } catch {
      return [];
    }
  }, [prices, params.costBps, params.slippageBps, errors.length]);

  const set = (k: keyof BacktestParams) => (v: number) => setParams((p) => ({ ...p, [k]: v }));

  const register = () => {
    if (!result) return;
    const exp: Experiment = {
      id: `EXP-${String(experiments.length + 1).padStart(3, "0")}`,
      createdAt: new Date().toISOString(),
      hypothesis,
      methodology: "MA crossover · señal en cierre t aplicada a retorno t→t+1 · holdout OOS final · walk-forward anclado",
      dataset: `${universe[asset].label} · seed ${universe[asset].seed} · n=${prices.length} · SIMULATED`,
      code: "src/lib/backtest.ts@runMaCrossoverBacktest",
      params,
      isSharpe: result.inSample.sharpe,
      oosSharpe: result.outOfSample.sharpe,
      oosMaxDd: result.outOfSample.maxDrawdown,
      status: "HYPOTHESIS",
    };
    setExperiments((e) => [exp, ...e]);
    log({ module: "Quant Lab", action: "EXPERIMENTO REGISTRADO", detail: `${exp.id} · ${exp.dataset} · OOS Sharpe ${exp.oosSharpe.toFixed(2)}` });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Card title="Parámetros del experimento">
          <div className="space-y-3">
            <SelectField id="bt-asset" label="Dataset (DEMO)" value={asset} options={ids.map((id) => ({ value: id, label: universe[id].label }))} onChange={setAsset} />
            <div className="grid grid-cols-2 gap-2">
              <NumberField id="bt-fast" label="MA rápida" value={params.fast} onChange={set("fast")} min={2} />
              <NumberField id="bt-slow" label="MA lenta" value={params.slow} onChange={set("slow")} min={3} />
              <NumberField id="bt-cost" label="Costo" suffix="bps" value={params.costBps} onChange={set("costBps")} min={0} max={500} />
              <NumberField id="bt-slip" label="Slippage" suffix="bps" value={params.slippageBps} onChange={set("slippageBps")} min={0} max={500} />
            </div>
            <NumberField id="bt-oos" label="Fracción holdout OOS" value={params.oosFraction} step={0.05} onChange={set("oosFraction")} min={0.1} max={0.5} />
            <TextField id="bt-hyp" label="Hipótesis" value={hypothesis} onChange={setHypothesis} multiline />
            {errors.length > 0 && <Callout tone="bad" title="Parámetros inválidos">{errors.join(" · ")}</Callout>}
            <Button onClick={register} disabled={!result || hypothesis.trim().length < 5}>Registrar experimento</Button>
          </div>
        </Card>
        <div className="space-y-4">
          {result ? (
            <>
              <ChartFrame
                title="Curva de capital: estrategia vs buy & hold"
                meta={{ source: `Generador sintético seed ${universe[asset].seed}`, period: `${prices.length} pasos simulados`, unit: "Índice (base 1.0)", updatedAt: DEMO_UPDATED_AT, demo: true }}
                table={{ head: ["t", "Estrategia", "Buy & hold"], rows: result.equity.filter((_, i) => i % 21 === 0).map((v, k) => [k * 21, v.toFixed(4), buyHold[k * 21]?.toFixed(4) ?? "—"]) }}
              >
                <LineChart series={[{ name: "Estrategia (neto de costos)", values: result.equity }, { name: "Buy & hold", values: buyHold }]} marker={{ index: result.splitIndex, label: "inicio OOS" }} xLabel={(i) => `t=${i}`} />
              </ChartFrame>
              <DataTable
                head={["Segmento", "Periodos", "Retorno total", "Ret. anual", "Vol anual", "Sharpe", "Max DD", "Turnover", "Costos"]}
                rows={[["In-sample", result.inSample], ["Out-of-sample", result.outOfSample]].map(([n, m]) => {
                  const s = m as BacktestResult["inSample"];
                  return [n as string, fmtNum(s.periods), fmtPct(s.totalReturn), fmtPct(s.annualizedReturn), fmtPct(s.annualizedVol), fmtNum(s.sharpe, 2), fmtPct(s.maxDrawdown), fmtNum(s.turnover), fmtPct(s.costsPaid, 2)];
                })}
              />
              <div className="space-y-1.5">{result.warnings.map((w) => <Callout key={w} tone="warn">{w}</Callout>)}</div>
            </>
          ) : (
            <Callout tone="bad">Corrige los parámetros para ejecutar el backtest.</Callout>
          )}
        </div>
      </div>

      <Card title="Walk-forward anclado (4 folds · grid fijo)">
        {wf.length === 0 ? <p className="text-xs text-muted">Sin resultados.</p> : (
          <>
            <DataTable head={["Fold", "Train hasta", "Test hasta", "Parámetros elegidos", "Sharpe train", "Sharpe test"]} rows={wf.map((f) => [f.fold, f.trainEnd, f.testEnd, `${f.chosenFast}/${f.chosenSlow}`, fmtNum(f.trainSharpe, 2), fmtNum(f.testSharpe, 2)])} />
            <p className="mt-2 text-xs text-muted">Sharpe OOS promedio: <span className="num text-ink">{fmtNum(averageOosSharpe(wf), 2)}</span>. Parámetros seleccionados solo con datos de entrenamiento de cada fold.</p>
          </>
        )}
      </Card>

      <Card title="Experiment tracking (sesión)">
        {experiments.length === 0 ? <p className="text-xs text-muted">Sin experimentos registrados. Cada registro guarda hipótesis, metodología, dataset, código, parámetros y resultados.</p> : (
          <DataTable head={["ID", "Hipótesis", "Dataset", "Parámetros", "Sharpe IS", "Sharpe OOS", "Max DD OOS", "Estado"]} rows={experiments.map((e) => [e.id, e.hypothesis, e.dataset, `MA ${e.params.fast}/${e.params.slow} · ${e.params.costBps + e.params.slippageBps} bps · OOS ${e.params.oosFraction}`, fmtNum(e.isSharpe, 2), fmtNum(e.oosSharpe, 2), fmtPct(e.oosMaxDd), e.status])} />
        )}
        <p className="mt-2 text-[10px] text-muted">Ningún modelo se etiqueta como generador de alpha sin pruebas OOS robustas, costos realistas y revisión independiente. Persistencia en base de datos: pendiente.</p>
      </Card>
    </div>
  );
}
