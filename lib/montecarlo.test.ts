import { describe, expect, test } from "vitest";
import { mulberry32, quantile, simulateFx, type FxSimInput } from "./montecarlo";

const base: FxSimInput = {
  spot: 20,
  volatility: 0.12,
  drift: 0,
  horizonDays: 90,
  payableUsd: 1_000_000,
  paths: 2_000,
  steps: 30,
  seed: 7,
};

describe("mulberry32", () => {
  test("is deterministic for the same seed", () => {
    const a = mulberry32(1);
    const b = mulberry32(1);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe("quantile", () => {
  test("returns 0 for empty input", () => {
    expect(quantile([], 0.5)).toBe(0);
  });
});

describe("simulateFx", () => {
  test("zero volatility keeps every path at spot", () => {
    const r = simulateFx({ ...base, volatility: 0 });
    expect(r.var95Mxn).toBeCloseTo(0);
    expect(r.expectedCostMxn).toBeCloseTo(20_000_000);
  });

  test("fan widens over time and CVaR is at least VaR", () => {
    const r = simulateFx(base);
    const first = r.fan[0];
    const last = r.fan[r.fan.length - 1];
    expect(last.p95 - last.p05).toBeGreaterThan(first.p95 - first.p05);
    expect(r.var95Mxn).toBeGreaterThan(0);
    expect(r.cvar95Mxn).toBeGreaterThanOrEqual(r.var95Mxn);
    expect(r.fan).toHaveLength(base.steps + 1);
  });
});
