import { cumulativeEquity, drawdown, mean, sharpeRatio, stdev, TRADING_DAYS } from "./stats";

export interface BacktestParams {
  fast: number;
  slow: number;
  /** One-way transaction cost in basis points applied on every position change. */
  costBps: number;
  /** Additional slippage in basis points per position change. */
  slippageBps: number;
  /** Fraction of the sample reserved as out-of-sample holdout (end of series). */
  oosFraction: number;
}

export interface SegmentMetrics {
  periods: number;
  totalReturn: number;
  annualizedReturn: number;
  annualizedVol: number;
  sharpe: number;
  maxDrawdown: number;
  turnover: number;
  costsPaid: number;
}

export interface BacktestResult {
  params: BacktestParams;
  positions: number[];
  strategyReturns: number[];
  equity: number[];
  splitIndex: number;
  inSample: SegmentMetrics;
  outOfSample: SegmentMetrics;
  warnings: string[];
}

export function validateBacktestParams(p: BacktestParams, length: number): string[] {
  const errors: string[] = [];
  if (!Number.isInteger(p.fast) || p.fast < 2) errors.push("fast window must be an integer >= 2");
  if (!Number.isInteger(p.slow) || p.slow <= p.fast) errors.push("slow window must be an integer greater than fast");
  if (p.costBps < 0 || p.costBps > 500) errors.push("costBps must be within [0, 500]");
  if (p.slippageBps < 0 || p.slippageBps > 500) errors.push("slippageBps must be within [0, 500]");
  if (!(p.oosFraction >= 0.1 && p.oosFraction <= 0.5)) errors.push("oosFraction must be within [0.1, 0.5]");
  if (length < p.slow * 3) errors.push("series too short for the chosen slow window");
  return errors;
}

export function movingAverage(values: readonly number[], window: number): (number | null)[] {
  let sum = 0;
  return values.map((v, i) => {
    sum += v;
    if (i >= window) sum -= values[i - window];
    return i >= window - 1 ? sum / window : null;
  });
}

function segmentMetrics(returns: number[], positions: number[], costs: number[]): SegmentMetrics {
  if (returns.length < 2) {
    return { periods: returns.length, totalReturn: 0, annualizedReturn: 0, annualizedVol: 0, sharpe: 0, maxDrawdown: 0, turnover: 0, costsPaid: 0 };
  }
  const equity = cumulativeEquity(returns);
  const total = equity[equity.length - 1] - 1;
  let turnover = 0;
  for (let i = 1; i < positions.length; i += 1) turnover += Math.abs(positions[i] - positions[i - 1]);
  return {
    periods: returns.length,
    totalReturn: total,
    annualizedReturn: (1 + total) ** (TRADING_DAYS / returns.length) - 1,
    annualizedVol: stdev(returns) * Math.sqrt(TRADING_DAYS),
    sharpe: sharpeRatio(returns),
    maxDrawdown: drawdown(equity).maxDrawdown,
    turnover,
    costsPaid: costs.reduce((a, c) => a + c, 0),
  };
}

/**
 * Moving-average crossover research backtest on DEMO data.
 * Look-ahead control: the signal computed with information up to close t is applied to the return t -> t+1.
 * Costs + slippage are charged on every position change. Last `oosFraction` of the sample is an untouched holdout.
 */
export function runMaCrossoverBacktest(prices: readonly number[], params: BacktestParams): BacktestResult {
  const errors = validateBacktestParams(params, prices.length);
  if (errors.length > 0) throw new Error(errors.join("; "));
  const fastMa = movingAverage(prices, params.fast);
  const slowMa = movingAverage(prices, params.slow);
  const signal = prices.map((_, i) => {
    const f = fastMa[i];
    const s = slowMa[i];
    return f !== null && s !== null && f > s ? 1 : 0;
  });
  const assetReturns = prices.slice(1).map((p, i) => p / prices[i] - 1);
  const perChangeCost = (params.costBps + params.slippageBps) / 10_000;
  const positions: number[] = [];
  const costs: number[] = [];
  const strategyReturns = assetReturns.map((r, i) => {
    const position = signal[i]; // decided at close i, earns return i -> i+1 (no look-ahead)
    const previous = i === 0 ? 0 : signal[i - 1];
    const cost = Math.abs(position - previous) * perChangeCost;
    positions.push(position);
    costs.push(cost);
    return position * r - cost;
  });
  const splitIndex = Math.floor(strategyReturns.length * (1 - params.oosFraction));
  const inSample = segmentMetrics(strategyReturns.slice(0, splitIndex), positions.slice(0, splitIndex), costs.slice(0, splitIndex));
  const outOfSample = segmentMetrics(strategyReturns.slice(splitIndex), positions.slice(splitIndex), costs.slice(splitIndex));
  const warnings: string[] = ["DEMO / SIMULATED data: results are not evidence of alpha."];
  if (inSample.sharpe > 0 && outOfSample.sharpe < inSample.sharpe * 0.5) warnings.push("OOS Sharpe degrades >50% vs in-sample: likely overfitting.");
  if (outOfSample.periods < 120) warnings.push("OOS window shorter than 120 periods: low statistical power.");
  if (params.costBps + params.slippageBps === 0) warnings.push("Zero costs assumed: unrealistic.");
  return { params, positions, strategyReturns, equity: cumulativeEquity(strategyReturns), splitIndex, inSample, outOfSample, warnings };
}

export interface WalkForwardFold {
  fold: number;
  trainStart: number;
  trainEnd: number;
  testEnd: number;
  chosenFast: number;
  chosenSlow: number;
  trainSharpe: number;
  testSharpe: number;
}

/**
 * Anchored walk-forward: for each fold choose (fast, slow) from a grid on the training window only,
 * then evaluate on the following untouched test window.
 */
export function walkForward(
  prices: readonly number[],
  grid: readonly { fast: number; slow: number }[],
  folds: number,
  costBps: number,
): WalkForwardFold[] {
  if (folds < 2 || folds > 10) throw new Error("walkForward: folds must be within [2, 10]");
  if (grid.length === 0) throw new Error("walkForward: grid is empty");
  const chunk = Math.floor(prices.length / (folds + 1));
  const result: WalkForwardFold[] = [];
  for (let k = 1; k <= folds; k += 1) {
    const trainEnd = chunk * k;
    const testEnd = Math.min(prices.length, trainEnd + chunk);
    const train = prices.slice(0, trainEnd + 1);
    let best = { fast: grid[0].fast, slow: grid[0].slow, sharpe: -Infinity };
    for (const g of grid) {
      if (train.length < g.slow * 3) continue;
      const r = runMaCrossoverBacktest(train, { ...g, costBps, slippageBps: 0, oosFraction: 0.1 });
      const s = sharpeRatio(r.strategyReturns);
      if (s > best.sharpe) best = { fast: g.fast, slow: g.slow, sharpe: s };
    }
    // Test: warm up indicators with training data, but score only the test-window returns.
    const warm = prices.slice(Math.max(0, trainEnd - best.slow * 2), testEnd);
    const full = runMaCrossoverBacktest(warm, { fast: best.fast, slow: best.slow, costBps, slippageBps: 0, oosFraction: 0.1 });
    const testReturns = full.strategyReturns.slice(full.strategyReturns.length - (testEnd - trainEnd - 1));
    result.push({
      fold: k,
      trainStart: 0,
      trainEnd,
      testEnd,
      chosenFast: best.fast,
      chosenSlow: best.slow,
      trainSharpe: Number.isFinite(best.sharpe) ? best.sharpe : 0,
      testSharpe: testReturns.length > 1 ? sharpeRatio(testReturns) : 0,
    });
  }
  return result;
}

export function averageOosSharpe(folds: readonly WalkForwardFold[]): number {
  return folds.length === 0 ? 0 : mean(folds.map((f) => f.testSharpe));
}
