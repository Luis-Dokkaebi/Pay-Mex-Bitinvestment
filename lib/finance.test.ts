import { describe, expect, test } from "vitest";
import {
  companyPnl,
  internalValue,
  marketScenario,
  priceRound,
  productPnl,
  safeDiv,
  unitEconomics,
  type MarketInput,
  type ProductAssumption,
} from "./finance";

const product: ProductAssumption = {
  id: "p",
  name: "Producto",
  priceMonthly: 1_000,
  implementationFee: 5_000,
  infraCostMonthly: 100,
  supportCostMonthly: 150,
  clients: { conservador: 2, base: 10, agresivo: 20 },
};

describe("safeDiv", () => {
  test("returns 0 when dividing by zero", () => {
    expect(safeDiv(5, 0)).toBe(0);
  });
});

describe("productPnl", () => {
  test("computes MRR, ARR, services and gross margin", () => {
    const r = productPnl(product, "base");
    expect(r.mrr).toBe(10_000);
    expect(r.arr).toBe(120_000);
    expect(r.servicesRevenue).toBe(50_000);
    expect(r.revenue).toBe(170_000);
    expect(r.directCosts).toBe(30_000);
    expect(r.grossMargin).toBeCloseTo(140_000 / 170_000);
  });

  test("never counts negative clients", () => {
    const r = productPnl({ ...product, clients: { ...product.clients, base: -3 } }, "base");
    expect(r.clients).toBe(0);
    expect(r.revenue).toBe(0);
    expect(r.grossMargin).toBe(0);
  });
});

describe("companyPnl", () => {
  test("EBITDA equals gross profit minus opex", () => {
    const r = companyPnl(
      [product, product],
      { engineering: 100_000, salesMarketing: 50_000, generalAdmin: 30_000 },
      "base",
    );
    expect(r.revenue).toBe(340_000);
    expect(r.grossProfit).toBe(280_000);
    expect(r.opex).toBe(180_000);
    expect(r.ebitda).toBe(100_000);
    expect(r.ebitdaMargin).toBeCloseTo(100_000 / 340_000);
  });
});

describe("unitEconomics", () => {
  test("LTV, LTV/CAC and payback", () => {
    const r = unitEconomics({ arpaMonthly: 1_000, grossMargin: 0.8, monthlyChurn: 0.02, cac: 8_000 });
    expect(r.lifetimeMonths).toBe(50);
    expect(r.ltv).toBe(40_000);
    expect(r.ltvToCac).toBe(5);
    expect(r.cacPaybackMonths).toBe(10);
  });
});

describe("marketScenario", () => {
  const input: MarketInput = {
    tam: 100_000_000_000,
    samShare: 0.1,
    takeRate: 0.01,
    avgGoodsPerClient: 1_000_000,
    subscriptionMonthly: 500,
    servicesPerClient: 2_000,
    variableCostShare: 0.4,
    fixedOpex: 1_000_000,
    workingCapitalDays: 0,
  };

  test("separates goods processed from PAY MEX revenue", () => {
    const r = marketScenario(input, 0.01);
    expect(r.sam).toBe(10_000_000_000);
    expect(r.goodsProcessed).toBe(100_000_000);
    expect(r.clients).toBe(100);
    expect(r.transactionRevenue).toBe(1_000_000);
    expect(r.subscriptionRevenue).toBe(600_000);
    expect(r.servicesRevenue).toBe(200_000);
    expect(r.revenue).toBe(1_800_000);
    expect(r.revenue).toBeLessThan(r.goodsProcessed);
    expect(r.ebitda).toBe(1_800_000 - 400_000 - 1_000_000);
  });

  test("working capital scales with financed days", () => {
    const r = marketScenario({ ...input, workingCapitalDays: 73 }, 0.01);
    expect(r.workingCapital).toBeCloseTo(20_000_000);
  });
});

describe("priceRound", () => {
  test("post-money and dilution follow the master formulas", () => {
    const r = priceRound({
      preMoney: 20_000_000,
      newCapital: 5_000_000,
      optionPoolPost: 0,
      holders: [{ name: "Fundadores", shares: 8_000_000 }],
    });
    expect(r.postMoney).toBe(25_000_000);
    expect(r.dilution).toBeCloseTo(0.2);
    expect(r.table[0].pctAfter).toBeCloseTo(0.8);
    expect(r.pricePerShare).toBeCloseTo(2.5);
  });

  test("option pool dilutes existing holders, not the new investor", () => {
    const r = priceRound({
      preMoney: 20_000_000,
      newCapital: 5_000_000,
      optionPoolPost: 0.1,
      holders: [{ name: "Fundadores", shares: 7_000_000 }],
    });
    const total = r.table.reduce((a, row) => a + row.pctAfter, 0);
    expect(total).toBeCloseTo(1);
    expect(r.table.find((t) => t.name === "Inversionista Serie A")?.pctAfter).toBeCloseTo(0.2);
    expect(r.table[0].pctAfter).toBeCloseTo(0.7);
  });
});

describe("internalValue", () => {
  test("sums labor, tooling and execution savings", () => {
    const r = internalValue({
      hoursSavedPerMonth: 100,
      loadedCostPerHour: 50,
      avoidedToolingPerYear: 10_000,
      executionSavingsBps: 1,
      annualTradedNotional: 100_000_000,
    });
    expect(r.laborSavings).toBe(60_000);
    expect(r.executionSavings).toBe(10_000);
    expect(r.total).toBe(80_000);
  });
});
