export const TRADING_DAYS = 252;

function assertNonEmpty(values: readonly number[], name: string): void {
  if (values.length === 0) throw new Error(`${name}: input series is empty`);
  if (values.some((v) => !Number.isFinite(v))) throw new Error(`${name}: input contains non-finite values`);
}

export function mean(values: readonly number[]): number {
  assertNonEmpty(values, "mean");
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

/** Sample standard deviation (n - 1). Returns 0 for a single observation. */
export function stdev(values: readonly number[]): number {
  assertNonEmpty(values, "stdev");
  if (values.length < 2) return 0;
  const m = mean(values);
  const variance = values.reduce((acc, v) => acc + (v - m) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

/** Simple returns r_t = P_t / P_{t-1} - 1. */
export function simpleReturns(prices: readonly number[]): number[] {
  assertNonEmpty(prices, "simpleReturns");
  if (prices.some((p) => p <= 0)) throw new Error("simpleReturns: prices must be positive");
  return prices.slice(1).map((p, i) => p / prices[i] - 1);
}

/** Linear-interpolated quantile, q in [0, 1]. */
export function quantile(values: readonly number[], q: number): number {
  assertNonEmpty(values, "quantile");
  if (q < 0 || q > 1) throw new Error("quantile: q must be within [0, 1]");
  const sorted = [...values].sort((a, b) => a - b);
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function assertConfidence(confidence: number): void {
  if (!(confidence > 0 && confidence < 1)) throw new Error("confidence must be within (0, 1)");
}

/** Historical VaR expressed as a positive loss fraction. */
export function historicalVaR(returns: readonly number[], confidence = 0.95): number {
  assertConfidence(confidence);
  return Math.max(0, -quantile(returns, 1 - confidence));
}

/** Historical CVaR / Expected Shortfall: mean loss beyond the VaR threshold (positive fraction). */
export function historicalCVaR(returns: readonly number[], confidence = 0.95): number {
  assertConfidence(confidence);
  const threshold = quantile(returns, 1 - confidence);
  const tail = returns.filter((r) => r <= threshold);
  return Math.max(0, -mean(tail));
}

/** Inverse standard normal CDF (Acklam's rational approximation). */
export function inverseNormalCdf(p: number): number {
  if (!(p > 0 && p < 1)) throw new Error("inverseNormalCdf: p must be within (0, 1)");
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pLow = 0.02425;
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - pLow) return -inverseNormalCdf(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/** Parametric (Gaussian) VaR as a positive loss fraction. */
export function parametricVaR(returns: readonly number[], confidence = 0.95): number {
  assertConfidence(confidence);
  const z = inverseNormalCdf(1 - confidence);
  return Math.max(0, -(mean(returns) + z * stdev(returns)));
}

export interface DrawdownResult {
  maxDrawdown: number; // positive fraction
  peakIndex: number;
  troughIndex: number;
  series: number[]; // drawdown per point (<= 0)
}

export function drawdown(equity: readonly number[]): DrawdownResult {
  assertNonEmpty(equity, "drawdown");
  let peak = equity[0];
  let peakIdx = 0;
  let best: DrawdownResult = { maxDrawdown: 0, peakIndex: 0, troughIndex: 0, series: [] };
  const series = equity.map((v, i) => {
    if (v > peak) {
      peak = v;
      peakIdx = i;
    }
    const dd = peak === 0 ? 0 : v / peak - 1;
    if (-dd > best.maxDrawdown) best = { ...best, maxDrawdown: -dd, peakIndex: peakIdx, troughIndex: i };
    return dd;
  });
  return { ...best, series };
}

export function annualizedVolatility(returns: readonly number[], periodsPerYear = TRADING_DAYS): number {
  return stdev(returns) * Math.sqrt(periodsPerYear);
}

/** RiskMetrics-style EWMA volatility path (per period). */
export function ewmaVolatility(returns: readonly number[], lambda = 0.94): number[] {
  assertNonEmpty(returns, "ewmaVolatility");
  if (!(lambda > 0 && lambda < 1)) throw new Error("ewmaVolatility: lambda must be within (0, 1)");
  let variance = returns[0] ** 2;
  return returns.map((r) => {
    variance = lambda * variance + (1 - lambda) * r * r;
    return Math.sqrt(variance);
  });
}

export function correlation(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length) throw new Error("correlation: series length mismatch");
  if (a.length < 2) throw new Error("correlation: need at least 2 observations");
  const ma = mean(a);
  const mb = mean(b);
  let cov = 0;
  let va = 0;
  let vb = 0;
  for (let i = 0; i < a.length; i += 1) {
    cov += (a[i] - ma) * (b[i] - mb);
    va += (a[i] - ma) ** 2;
    vb += (b[i] - mb) ** 2;
  }
  if (va === 0 || vb === 0) return 0;
  return cov / Math.sqrt(va * vb);
}

/** Annualized Sharpe ratio assuming zero risk-free rate unless provided (per-period rf). */
export function sharpeRatio(returns: readonly number[], rfPerPeriod = 0, periodsPerYear = TRADING_DAYS): number {
  const excess = returns.map((r) => r - rfPerPeriod);
  const sd = stdev(excess);
  if (sd === 0) return 0;
  return (mean(excess) / sd) * Math.sqrt(periodsPerYear);
}

export function cumulativeEquity(returns: readonly number[], start = 1): number[] {
  let level = start;
  return [start, ...returns.map((r) => (level *= 1 + r))];
}
