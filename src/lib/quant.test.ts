import { describe, expect, test } from "vitest";
import { generateDemoSeries } from "./demo-data";
import { movingAverage, runMaCrossoverBacktest, validateBacktestParams, walkForward } from "./backtest";
import { classifyVolRegimes, cusumChangePoints, regimeClassificationQuality } from "./regime";
import { createRng } from "./random";

const series = generateDemoSeries({ seed: 7, length: 600, start: 100 });

describe("demo data", () => {
  test("is deterministic for a seed", () => {
    expect(generateDemoSeries({ seed: 7, length: 600, start: 100 }).prices).toEqual(series.prices);
    expect(createRng(1)()).toBe(createRng(1)());
  });
  test("validates inputs", () => {
    expect(() => generateDemoSeries({ seed: 1, length: 1, start: 100 })).toThrow();
    expect(() => generateDemoSeries({ seed: 1, length: 10, start: 0 })).toThrow();
  });
});

describe("backtest", () => {
  const params = { fast: 10, slow: 40, costBps: 5, slippageBps: 2, oosFraction: 0.3 };

  test("moving average", () => {
    expect(movingAverage([1, 2, 3, 4], 2)).toEqual([null, 1.5, 2.5, 3.5]);
  });

  test("param validation", () => {
    expect(validateBacktestParams({ ...params, slow: 5 }, 600)).not.toHaveLength(0);
    expect(validateBacktestParams(params, 600)).toHaveLength(0);
    expect(() => runMaCrossoverBacktest(series.prices, { ...params, oosFraction: 0.9 })).toThrow();
  });

  test("no look-ahead: changing the last price does not change earlier strategy returns", () => {
    const a = runMaCrossoverBacktest(series.prices, params);
    const altered = [...series.prices.slice(0, -1), series.prices[series.prices.length - 1] * 1.5];
    const b = runMaCrossoverBacktest(altered, params);
    expect(b.strategyReturns.slice(0, -1)).toEqual(a.strategyReturns.slice(0, -1));
  });

  test("costs reduce performance", () => {
    const free = runMaCrossoverBacktest(series.prices, { ...params, costBps: 0, slippageBps: 0 });
    const costly = runMaCrossoverBacktest(series.prices, { ...params, costBps: 50, slippageBps: 50 });
    expect(costly.equity[costly.equity.length - 1]).toBeLessThan(free.equity[free.equity.length - 1]);
    expect(free.warnings.join(" ")).toMatch(/Zero costs/);
  });

  test("split index honors oos fraction", () => {
    const r = runMaCrossoverBacktest(series.prices, params);
    expect(r.splitIndex).toBe(Math.floor(r.strategyReturns.length * 0.7));
    expect(r.inSample.periods + r.outOfSample.periods).toBe(r.strategyReturns.length);
  });

  test("walk forward produces requested folds", () => {
    const folds = walkForward(series.prices, [{ fast: 5, slow: 20 }, { fast: 10, slow: 30 }], 4, 5);
    expect(folds).toHaveLength(4);
    folds.forEach((f) => expect(f.testEnd).toBeGreaterThan(f.trainEnd));
    expect(() => walkForward(series.prices, [], 3, 5)).toThrow();
  });
});

describe("regime", () => {
  const returns = series.prices.slice(1).map((p, i) => p / series.prices[i] - 1);

  test("classifier returns null during warm-up and labels afterwards", () => {
    const r = classifyVolRegimes(returns, 20);
    expect(r.states[0]).toBeNull();
    expect(r.states.filter((s) => s !== null).length).toBeGreaterThan(400);
    expect(() => classifyVolRegimes(returns, 2)).toThrow();
  });

  test("quality metrics on synthetic truth", () => {
    const q = regimeClassificationQuality([1, 0, 1, null], [1, 0, 0, 1]);
    expect(q.evaluated).toBe(3);
    expect(q.accuracy).toBeCloseTo(2 / 3);
    expect(q.falsePositiveRate).toBeCloseTo(0.5);
  });

  test("cusum flags a volatility break", () => {
    const calm = Array.from({ length: 100 }, (_, i) => (i % 2 === 0 ? 0.002 : -0.002));
    const wild = Array.from({ length: 50 }, (_, i) => (i % 2 === 0 ? 0.03 : -0.03));
    const pts = cusumChangePoints([...calm, ...wild], 60);
    expect(pts.length).toBeGreaterThan(0);
    expect(pts[0]).toBeGreaterThanOrEqual(100);
  });
});
