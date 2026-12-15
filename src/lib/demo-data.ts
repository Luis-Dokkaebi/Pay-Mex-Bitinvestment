import { createRng, normal } from "./random";

/**
 * DEMO / SIMULATED market data. Generated from a seeded regime-switching random walk.
 * It is NOT market data, NOT historical prices and must never be presented as such.
 */
export interface DemoSeries {
  label: string;
  unit: string;
  seed: number;
  prices: number[];
  /** Ground-truth simulated regime per step (0 = calm, 1 = stressed). Only knowable because data is synthetic. */
  trueRegimes: number[];
}

export interface DemoSeriesOptions {
  seed: number;
  length: number;
  start: number;
  calmDrift?: number;
  calmVol?: number;
  stressDrift?: number;
  stressVol?: number;
  switchProb?: number;
  label?: string;
  unit?: string;
}

export function generateDemoSeries(opts: DemoSeriesOptions): DemoSeries {
  if (opts.length < 2) throw new Error("generateDemoSeries: length must be >= 2");
  if (opts.start <= 0) throw new Error("generateDemoSeries: start must be positive");
  const rng = createRng(opts.seed);
  const calm = { drift: opts.calmDrift ?? 0.0004, vol: opts.calmVol ?? 0.007 };
  const stress = { drift: opts.stressDrift ?? -0.0012, vol: opts.stressVol ?? 0.022 };
  const switchProb = opts.switchProb ?? 0.02;
  const prices = [opts.start];
  const trueRegimes = [0];
  let regime = 0;
  for (let i = 1; i < opts.length; i += 1) {
    if (rng() < switchProb) regime = 1 - regime;
    const p = regime === 0 ? calm : stress;
    const r = p.drift + p.vol * normal(rng);
    prices.push(prices[i - 1] * Math.exp(r));
    trueRegimes.push(regime);
  }
  return { label: opts.label ?? "DEMO ASSET", unit: opts.unit ?? "index pts", seed: opts.seed, prices, trueRegimes };
}

export const DEMO_UNIVERSE = [
  { id: "DEMO-EQ", label: "DEMO Equity Index", seed: 11, start: 100 },
  { id: "DEMO-FX", label: "DEMO USD/MXN-like", seed: 23, start: 17.5, calmVol: 0.005, stressVol: 0.014, calmDrift: 0.0001, stressDrift: 0.0009 },
  { id: "DEMO-RATE", label: "DEMO Rates Proxy", seed: 37, start: 100, calmVol: 0.003, stressVol: 0.008 },
  { id: "DEMO-CMDTY", label: "DEMO Commodity Basket", seed: 53, start: 80, calmVol: 0.011, stressVol: 0.028 },
] as const;

export const DEMO_LENGTH = 756; // ~3 simulated "years" of daily steps
export const DEMO_UPDATED_AT = "2026-12-14";

export function demoUniverseSeries(): Record<string, DemoSeries> {
  return Object.fromEntries(
    DEMO_UNIVERSE.map((a) => [
      a.id,
      generateDemoSeries({ ...a, length: DEMO_LENGTH, label: a.label, unit: "SIMULATED units" }),
    ]),
  );
}
