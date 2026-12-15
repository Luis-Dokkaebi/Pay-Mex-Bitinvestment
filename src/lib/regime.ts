import { mean, stdev } from "./stats";

export interface RegimeResult {
  /** 0 = calm, 1 = stressed, null = insufficient history. */
  states: (0 | 1 | null)[];
  rollingVol: (number | null)[];
  threshold: number;
}

/**
 * Simplified volatility-regime classifier (rolling vol vs. expanding median, computed only with past data).
 * Placeholder for HMM / Markov-switching models which are IN DEVELOPMENT.
 */
export function classifyVolRegimes(returns: readonly number[], window = 20, multiplier = 1.25): RegimeResult {
  if (window < 5) throw new Error("classifyVolRegimes: window must be >= 5");
  const rollingVol: (number | null)[] = returns.map((_, i) => (i + 1 >= window ? stdev(returns.slice(i + 1 - window, i + 1)) : null));
  const seen: number[] = [];
  let lastThreshold = 0;
  const states = rollingVol.map((v) => {
    if (v === null) return null;
    seen.push(v);
    const sorted = [...seen].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    lastThreshold = median * multiplier;
    return seen.length < window ? null : v > lastThreshold ? 1 : 0;
  });
  return { states, rollingVol, threshold: lastThreshold };
}

/**
 * Two-sided CUSUM change-point detector on the magnitude of standardized returns (volatility-type breaks).
 * The baseline is estimated on a trailing window and re-estimated after each detection using only past data.
 */
export function cusumChangePoints(returns: readonly number[], burnIn = 60, k = 0.5, h = 8): number[] {
  if (returns.length <= burnIn) return [];
  const baseline = (end: number) => {
    const w = returns.slice(Math.max(0, end - burnIn), end).map(Math.abs);
    const mu = mean(w);
    return { mu, sd: Math.max(stdev(w), mu * 0.1, 1e-9) }; // floor avoids exploding z on near-constant windows
  };
  let { mu, sd } = baseline(burnIn);
  const points: number[] = [];
  let pos = 0;
  let neg = 0;
  let cooldownUntil = burnIn;
  for (let i = burnIn; i < returns.length; i += 1) {
    if (i < cooldownUntil) continue;
    const z = (Math.abs(returns[i]) - mu) / sd;
    pos = Math.max(0, pos + z - k);
    neg = Math.max(0, neg - z - k);
    if (pos > h || neg > h) {
      points.push(i);
      pos = 0;
      neg = 0;
      cooldownUntil = i + Math.floor(burnIn / 3);
      ({ mu, sd } = baseline(cooldownUntil > returns.length ? returns.length : i + 1));
    }
  }
  return points;
}

export interface ClassificationQuality {
  accuracy: number;
  falsePositiveRate: number;
  truePositiveRate: number;
  evaluated: number;
}

export function regimeClassificationQuality(predicted: readonly (0 | 1 | null)[], truth: readonly number[]): ClassificationQuality {
  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;
  predicted.forEach((p, i) => {
    if (p === null) return;
    const t = truth[i];
    if (p === 1 && t === 1) tp += 1;
    else if (p === 0 && t === 0) tn += 1;
    else if (p === 1 && t === 0) fp += 1;
    else fn += 1;
  });
  const n = tp + tn + fp + fn;
  return {
    accuracy: n === 0 ? 0 : (tp + tn) / n,
    falsePositiveRate: fp + tn === 0 ? 0 : fp / (fp + tn),
    truePositiveRate: tp + fn === 0 ? 0 : tp / (tp + fn),
    evaluated: n,
  };
}
