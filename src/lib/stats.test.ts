import { describe, expect, test } from "vitest";
import { annualizedVolatility, correlation, cumulativeEquity, drawdown, ewmaVolatility, historicalCVaR, historicalVaR, inverseNormalCdf, mean, parametricVaR, quantile, sharpeRatio, simpleReturns, stdev } from "./stats";

describe("stats", () => {
  test("mean and sample stdev", () => {
    expect(mean([1, 2, 3, 4])).toBe(2.5);
    expect(stdev([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 3);
    expect(stdev([5])).toBe(0);
  });

  test("rejects empty and non-finite input", () => {
    expect(() => mean([])).toThrow(/empty/);
    expect(() => stdev([1, Number.NaN])).toThrow(/non-finite/);
  });

  test("simple returns", () => {
    expect(simpleReturns([100, 110, 99])).toEqual([0.10000000000000009, -0.09999999999999998]);
    expect(() => simpleReturns([100, 0])).toThrow(/positive/);
  });

  test("quantile interpolates", () => {
    expect(quantile([1, 2, 3, 4, 5], 0.5)).toBe(3);
    expect(quantile([1, 2, 3, 4], 0.25)).toBeCloseTo(1.75);
    expect(() => quantile([1], 2)).toThrow();
  });

  test("historical VaR and CVaR are positive losses, CVaR >= VaR", () => {
    const r = [-0.05, -0.03, -0.02, 0.01, 0.02, 0.01, 0, 0.03, -0.01, 0.02];
    const v = historicalVaR(r, 0.9);
    const c = historicalCVaR(r, 0.9);
    expect(v).toBeGreaterThan(0);
    expect(c).toBeGreaterThanOrEqual(v);
    expect(() => historicalVaR(r, 1)).toThrow();
  });

  test("inverse normal cdf matches known quantiles", () => {
    expect(inverseNormalCdf(0.5)).toBeCloseTo(0, 6);
    expect(inverseNormalCdf(0.975)).toBeCloseTo(1.959964, 4);
    expect(inverseNormalCdf(0.01)).toBeCloseTo(-2.326348, 4);
  });

  test("parametric VaR for zero-mean series ~ 1.645 sigma", () => {
    const r = [0.01, -0.01, 0.01, -0.01, 0.01, -0.01];
    expect(parametricVaR(r, 0.95)).toBeCloseTo(1.6449 * stdev(r), 3);
  });

  test("drawdown finds peak and trough", () => {
    const dd = drawdown([100, 120, 90, 130, 117]);
    expect(dd.maxDrawdown).toBeCloseTo(0.25);
    expect(dd.peakIndex).toBe(1);
    expect(dd.troughIndex).toBe(2);
  });

  test("annualized vol scales with sqrt(252)", () => {
    const r = [0.01, -0.01, 0.02, -0.02];
    expect(annualizedVolatility(r)).toBeCloseTo(stdev(r) * Math.sqrt(252));
  });

  test("ewma volatility path length and validation", () => {
    expect(ewmaVolatility([0.01, 0.02, -0.01])).toHaveLength(3);
    expect(() => ewmaVolatility([0.01], 1)).toThrow();
  });

  test("correlation of perfectly linear series is 1 / -1", () => {
    expect(correlation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(correlation([1, 2, 3], [3, 2, 1])).toBeCloseTo(-1);
    expect(() => correlation([1], [1, 2])).toThrow();
  });

  test("sharpe zero when no dispersion; equity compounds", () => {
    expect(sharpeRatio([0.01, 0.01])).toBe(0);
    const eq = cumulativeEquity([0.1, -0.1]);
    expect(eq[2]).toBeCloseTo(0.99);
  });
});
