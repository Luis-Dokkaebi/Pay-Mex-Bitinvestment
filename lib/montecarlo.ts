/**
 * Illustrative FX Monte Carlo (geometric Brownian motion) for an import payable.
 * Synthetic simulation only: not a forecast, not a hedge, not investment advice.
 */

export interface FxSimInput {
  /** Spot rate MXN per USD (editable; user must capture the current rate). */
  spot: number;
  /** Annualised volatility (0..1). */
  volatility: number;
  /** Annualised drift (0..1), e.g. rate differential hypothesis. */
  drift: number;
  /** Horizon in calendar days until payment. */
  horizonDays: number;
  /** Payable amount in USD. */
  payableUsd: number;
  paths: number;
  steps: number;
  seed: number;
}

export interface FanPoint {
  day: number;
  p05: number;
  p50: number;
  p95: number;
}

export interface FxSimResult {
  fan: FanPoint[];
  expectedCostMxn: number;
  budgetCostMxn: number;
  var95Mxn: number;
  cvar95Mxn: number;
  worstCostMxn: number;
}

/** Deterministic PRNG so the demo is reproducible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normal(rand: () => number): number {
  const u = Math.max(rand(), 1e-12);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(q * (sorted.length - 1))));
  return sorted[idx];
}

export function simulateFx(i: FxSimInput): FxSimResult {
  const rand = mulberry32(i.seed);
  const dt = i.horizonDays / 365 / i.steps;
  const drift = (i.drift - 0.5 * i.volatility ** 2) * dt;
  const diffusion = i.volatility * Math.sqrt(dt);

  const byStep: number[][] = Array.from({ length: i.steps + 1 }, () => []);
  for (let p = 0; p < i.paths; p++) {
    let s = i.spot;
    byStep[0].push(s);
    for (let k = 1; k <= i.steps; k++) {
      s = s * Math.exp(drift + diffusion * normal(rand));
      byStep[k].push(s);
    }
  }

  const fan: FanPoint[] = byStep.map((vals, k) => {
    const sorted = [...vals].sort((a, b) => a - b);
    return {
      day: Math.round((k * i.horizonDays) / i.steps),
      p05: quantile(sorted, 0.05),
      p50: quantile(sorted, 0.5),
      p95: quantile(sorted, 0.95),
    };
  });

  const costs = byStep[i.steps].map((s) => s * i.payableUsd).sort((a, b) => a - b);
  const expectedCostMxn = costs.reduce((a, c) => a + c, 0) / costs.length;
  const p95 = quantile(costs, 0.95);
  const tail = costs.filter((c) => c >= p95);
  const tailMean = tail.reduce((a, c) => a + c, 0) / Math.max(1, tail.length);

  return {
    fan,
    expectedCostMxn,
    budgetCostMxn: i.spot * i.payableUsd,
    var95Mxn: p95 - expectedCostMxn,
    cvar95Mxn: tailMean - expectedCostMxn,
    worstCostMxn: costs[costs.length - 1] ?? 0,
  };
}
