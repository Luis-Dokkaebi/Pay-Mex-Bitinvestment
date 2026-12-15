import { describe, expect, test } from "vitest";
import { fxSensitivity, netExposure, simulateFx, validateFxInput } from "./fx";
import { buildSchedule, simulateExecution, uShapedProfile } from "./execution";
import { applyStress, equalWeights, herfindahl, inverseVolWeights, portfolioReturns } from "./portfolio";
import { cashConversionCycle, liquidityForecast, reconcile } from "./treasury";
import { landedCost, rankQuotes, validateLandedCost } from "./trade";

const fxBase = { spot: 17, annualVol: 0.12, annualDrift: 0, horizonDays: 90, paths: 2000, seed: 3, hedgeRatio: 0, forwardRate: 17.2 };

describe("fx", () => {
  test("net exposure and linear sensitivity", () => {
    expect(netExposure([{ id: "a", currency: "USD", amount: 100, maturityDays: 30 }, { id: "b", currency: "USD", amount: -40, maturityDays: 60 }])).toBe(60);
    expect(fxSensitivity(100, 17, [0.1])[0].pnl).toBeCloseTo(170);
  });

  test("full hedge removes P&L dispersion", () => {
    const r = simulateFx(-100_000, { ...fxBase, hedgeRatio: 1 });
    expect(r.varHedged).toBeLessThan(1e-6 + Math.abs(-100_000 * (17.2 - 17)));
    expect(r.varUnhedged).toBeGreaterThan(r.varHedged);
    const spread = Math.max(...r.pnlHedged) - Math.min(...r.pnlHedged);
    expect(spread).toBeLessThan(1e-6);
  });

  test("CVaR >= VaR and input validation", () => {
    const r = simulateFx(-50_000, fxBase);
    expect(r.cvarUnhedged).toBeGreaterThanOrEqual(r.varUnhedged);
    expect(validateFxInput({ ...fxBase, paths: 5 })).not.toHaveLength(0);
    expect(() => simulateFx(1, { ...fxBase, spot: -1 })).toThrow();
  });
});

describe("execution", () => {
  const buckets = 8;
  const base = { orderQty: 1000, buckets, volumeProfile: uShapedProfile(buckets), prices: Array(buckets).fill(100), arrivalPrice: 100, participation: 0.1, impactCoeffBps: 10, spreadBps: 4 };

  test("TWAP and VWAP schedules sum to order quantity", () => {
    const twap = buildSchedule({ ...base, algo: "TWAP" });
    const vwap = buildSchedule({ ...base, algo: "VWAP" });
    expect(twap.reduce((a, b) => a + b, 0)).toBeCloseTo(1000);
    expect(vwap.reduce((a, b) => a + b, 0)).toBeCloseTo(1000);
  });

  test("POV caps by participation and reports unfilled", () => {
    const r = simulateExecution({ ...base, algo: "POV", orderQty: 1_000_000 });
    expect(r.unfilledQty).toBeGreaterThan(0);
    expect(() => buildSchedule({ ...base, algo: "POV", participation: 0.9 })).toThrow();
  });

  test("buy shortfall is positive with spread and impact on flat prices", () => {
    const r = simulateExecution({ ...base, algo: "VWAP" });
    expect(r.implementationShortfallBps).toBeGreaterThan(2);
  });
});

describe("portfolio", () => {
  const assets = [[0.01, -0.01, 0.01, -0.01], [0.03, -0.03, 0.03, -0.03]];

  test("inverse vol overweights the low-vol asset and sums to 1", () => {
    const w = inverseVolWeights(assets, { minWeight: 0, maxWeight: 1 });
    expect(w[0]).toBeCloseTo(0.75);
    expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });

  test("respects max weight", () => {
    const w = inverseVolWeights(assets, { minWeight: 0, maxWeight: 0.6 });
    expect(w[0]).toBeLessThanOrEqual(0.6 + 1e-9);
    expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(() => inverseVolWeights(assets, { minWeight: 0, maxWeight: 0.3 })).toThrow(/infeasible/);
  });

  test("HHI, portfolio returns, stress", () => {
    expect(herfindahl(equalWeights(4))).toBeCloseTo(0.25);
    expect(portfolioReturns(assets, [0.5, 0.5])[0]).toBeCloseTo(0.02);
    expect(applyStress(["A", "B"], [0.5, 0.5], { id: "s", name: "s", shocks: { A: -0.2 } })).toBeCloseTo(-0.1);
  });
});

describe("treasury", () => {
  test("cash conversion cycle", () => {
    expect(cashConversionCycle({ inventoryDays: 40, receivableDays: 45, payableDays: 30 })).toBe(55);
    expect(() => cashConversionCycle({ inventoryDays: -1, receivableDays: 0, payableDays: 0 })).toThrow();
  });

  test("liquidity forecast weights uncertain inflows and flags minimum breaches", () => {
    const f = liquidityForecast(100, [
      { id: "1", label: "in", week: 1, amount: 100, certainty: "HYPOTHESIS" },
      { id: "2", label: "out", week: 2, amount: -200, certainty: "CONFIRMED" },
    ], 3, 0);
    expect(f[0].closing).toBeCloseTo(140);
    expect(f[1].belowMinimum).toBe(true);
    expect(() => liquidityForecast(0, [], 0, 0)).toThrow();
  });

  test("reconciliation matches by reference then by amount/date", () => {
    const r = reconcile(
      [{ id: "b1", date: "2026-01-01", amount: 100, reference: "X" }, { id: "b2", date: "2026-01-05", amount: 50, reference: "?" }, { id: "b3", date: "2026-01-09", amount: 7, reference: "Z" }],
      [{ id: "k1", date: "2026-01-02", amount: 100, reference: "X" }, { id: "k2", date: "2026-01-06", amount: 50, reference: "Y" }, { id: "k3", date: "2026-02-01", amount: 9, reference: "W" }],
    );
    expect(r.matched).toHaveLength(2);
    expect(r.unmatchedBank.map((x) => x.id)).toEqual(["b3"]);
    expect(r.unmatchedBook.map((x) => x.id)).toEqual(["k3"]);
  });
});

describe("trade", () => {
  const base = { fobValue: 1000, fxRate: 17, freight: 1000, insurance: 200, dutyRate: 0.1, otherTaxesRate: 0.16, brokerage: 500, inlandLogistics: 300, units: 10 };

  test("landed cost math", () => {
    const r = landedCost(base);
    expect(r.customsValue).toBe(18200);
    expect(r.duty).toBeCloseTo(1820);
    expect(r.otherTaxes).toBeCloseTo(3203.2);
    expect(r.total).toBeCloseTo(18200 + 1820 + 3203.2 + 800);
    expect(r.perUnit).toBeCloseTo(r.total / 10);
  });

  test("validation and ranking", () => {
    expect(validateLandedCost({ ...base, units: 0 })).not.toHaveLength(0);
    const ranked = rankQuotes([
      { supplier: "A", landed: base, leadTimeDays: 30, documentRisk: 0.1 },
      { supplier: "B", landed: { ...base, fobValue: 900 }, leadTimeDays: 30, documentRisk: 0.1 },
    ]);
    expect(ranked[0].supplier).toBe("B");
  });
});
