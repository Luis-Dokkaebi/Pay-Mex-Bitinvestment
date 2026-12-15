import { stdev } from "./stats";

export interface AllocationConstraints {
  minWeight: number;
  maxWeight: number;
}

/** Naive risk parity (inverse volatility) with box constraints, iteratively re-normalized. */
export function inverseVolWeights(returnsByAsset: readonly (readonly number[])[], c: AllocationConstraints): number[] {
  const n = returnsByAsset.length;
  if (n === 0) throw new Error("inverseVolWeights: no assets");
  if (c.minWeight < 0 || c.maxWeight > 1 || c.minWeight > c.maxWeight) throw new Error("inverseVolWeights: invalid constraints");
  if (c.minWeight * n > 1 + 1e-9 || c.maxWeight * n < 1 - 1e-9) throw new Error("inverseVolWeights: constraints infeasible for asset count");
  const inv = returnsByAsset.map((r) => {
    const s = stdev(r);
    return s === 0 ? 0 : 1 / s;
  });
  const sum = inv.reduce((a, v) => a + v, 0);
  let w = inv.map((v) => (sum === 0 ? 1 / n : v / sum));
  for (let iter = 0; iter < 100; iter += 1) {
    const clipped = w.map((x) => Math.min(c.maxWeight, Math.max(c.minWeight, x)));
    const total = clipped.reduce((a, v) => a + v, 0);
    const free = clipped.map((x) => x > c.minWeight + 1e-12 && x < c.maxWeight - 1e-12);
    const freeSum = clipped.reduce((a, v, i) => a + (free[i] ? v : 0), 0);
    const gap = 1 - total;
    if (Math.abs(gap) < 1e-10 || freeSum === 0) {
      w = clipped;
      break;
    }
    w = clipped.map((x, i) => (free[i] ? x + (gap * x) / freeSum : x));
  }
  return w;
}

export function equalWeights(n: number): number[] {
  if (n <= 0) throw new Error("equalWeights: n must be > 0");
  return Array.from({ length: n }, () => 1 / n);
}

/** Herfindahl–Hirschman concentration index of weights (1/n .. 1). */
export function herfindahl(weights: readonly number[]): number {
  return weights.reduce((a, w) => a + w * w, 0);
}

export function portfolioReturns(returnsByAsset: readonly (readonly number[])[], weights: readonly number[]): number[] {
  if (returnsByAsset.length !== weights.length) throw new Error("portfolioReturns: weights/assets mismatch");
  const len = Math.min(...returnsByAsset.map((r) => r.length));
  return Array.from({ length: len }, (_, t) => returnsByAsset.reduce((a, r, i) => a + r[t] * weights[i], 0));
}

export interface StressScenario {
  id: string;
  name: string;
  /** Shock per asset id, as a return. */
  shocks: Record<string, number>;
}

export function applyStress(assetIds: readonly string[], weights: readonly number[], scenario: StressScenario): number {
  return assetIds.reduce((a, id, i) => a + weights[i] * (scenario.shocks[id] ?? 0), 0);
}
