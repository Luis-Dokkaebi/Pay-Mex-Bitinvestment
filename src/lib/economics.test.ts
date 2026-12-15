import { describe, expect, test } from "vitest";
import { applyScenario, computeVenture, consolidate, EMPTY_ASSUMPTIONS, netDollarRetention, SIMULATED_EXAMPLE } from "./economics";
import { canSelectPilot, canValidate, eligibleForTraining, knowledgeRecordSchema, modeGates, nextVersion } from "./governance";

describe("venture economics", () => {
  test("empty assumptions produce zero revenue and null ratios", () => {
    const o = computeVenture(EMPTY_ASSUMPTIONS);
    expect(o.revenue).toBe(0);
    expect(o.grossMargin).toBeNull();
    expect(o.ltv).toBeNull();
    expect(o.runwayMonths).toBeNull();
  });

  test("SIMULATED example math", () => {
    const o = computeVenture(SIMULATED_EXAMPLE);
    expect(o.payingCustomers).toBe(3);
    expect(o.mrr).toBe(300);
    expect(o.arr).toBe(3600);
    expect(o.revenue).toBe(3600 + 3000);
    expect(o.grossMargin).toBeCloseTo((6600 - 2000) / 6600);
    expect(o.ebitda).toBe(6600 - 2000 - 6000);
    expect(o.ltv).toBeCloseTo((100 * o.grossMargin!) / 0.02);
    expect(o.cacPaybackMonths).toBeCloseTo(500 / (100 * o.grossMargin!));
    expect(o.runwayMonths).toBeCloseTo(10000 / (1400 / 12));
  });

  test("GMV is never counted as revenue", () => {
    const o = computeVenture({ ...SIMULATED_EXAMPLE, gmv: 1_000_000 });
    expect(o.revenue).toBe(6600);
    expect(o.gmv).toBe(1_000_000);
  });

  test("implementation and services are excluded from MRR/ARR", () => {
    const o = computeVenture({ ...SIMULATED_EXAMPLE, servicesRevenue: 5000, implementationPrice: 9999 });
    expect(o.arr).toBe(3600);
  });

  test("rejects invalid input", () => {
    expect(() => computeVenture({ ...EMPTY_ASSUMPTIONS, conversionRate: 2 })).toThrow();
    expect(() => computeVenture({ ...EMPTY_ASSUMPTIONS, potentialClients: 5, pilots: 10 })).toThrow(/pilots/);
  });

  test("scenarios order conservative < base < expansive revenue", () => {
    const r = (s: "conservative" | "base" | "expansive") => computeVenture(applyScenario(SIMULATED_EXAMPLE, s)).revenue;
    expect(r("conservative")).toBeLessThan(r("base"));
    expect(r("base")).toBeLessThan(r("expansive"));
  });

  test("consolidation eliminates intragroup revenue without changing EBITDA", () => {
    const a = { ...SIMULATED_EXAMPLE, intragroupRevenue: 1000 };
    const b = SIMULATED_EXAMPLE;
    const c = consolidate([a, b]);
    const standalone = computeVenture(a).ebitda + computeVenture(b).ebitda;
    expect(c.revenue).toBe(6600 * 2 - 1000);
    expect(c.ebitda).toBeCloseTo(standalone);
    expect(c.arr).toBeLessThan(7200);
    expect(() => consolidate([{ ...EMPTY_ASSUMPTIONS, intragroupRevenue: 1 }])).toThrow();
  });

  test("net dollar retention", () => {
    expect(netDollarRetention(100, 20, 5, 5)).toBeCloseTo(1.1);
    expect(netDollarRetention(0, 1, 0, 0)).toBeNull();
    expect(() => netDollarRetention(100, -1, 0, 0)).toThrow();
  });
});

describe("governance", () => {
  const valid = {
    title: "Criterio de crédito",
    category: "Regla" as const,
    content: "Descripción del criterio de decisión.",
    source: "Entrevista 1",
    author: "Analista",
    date: "2026-12-14",
    status: "capturado" as const,
    confidentiality: "interna" as const,
    usageRights: "pendiente de autorización" as const,
    permissions: "equipo núcleo" as const,
  };

  test("knowledge record schema validates required metadata", () => {
    expect(knowledgeRecordSchema.safeParse(valid).success).toBe(true);
    expect(knowledgeRecordSchema.safeParse({ ...valid, source: "" }).success).toBe(false);
    expect(knowledgeRecordSchema.safeParse({ ...valid, date: "14/12/2026" }).success).toBe(false);
  });

  test("only Gerardo with authorized rights can validate", () => {
    expect(canValidate({ usageRights: "autorizado" }, "Otro").ok).toBe(false);
    expect(canValidate({ usageRights: "pendiente de autorización" }, "Gerardo Martínez Gil").ok).toBe(false);
    expect(canValidate({ usageRights: "autorizado" }, "Gerardo Martínez Gil").ok).toBe(true);
  });

  test("training eligibility requires validated + authorized", () => {
    expect(eligibleForTraining({ status: "capturado", usageRights: "autorizado", confidentiality: "interna" })).toBe(false);
    expect(eligibleForTraining({ status: "validado", usageRights: "no autorizado", confidentiality: "pública" })).toBe(false);
    expect(eligibleForTraining({ status: "validado", usageRights: "autorizado", confidentiality: "confidencial" })).toBe(true);
  });

  test("versioning is immutable and appends history", () => {
    const rec = { ...valid, id: "k1", version: 1, history: [{ version: 1, status: "capturado", at: "2026-12-14", by: "a" }] };
    const next = nextVersion(rec, "pendiente", "b", "2026-12-15");
    expect(next.version).toBe(2);
    expect(next.history).toHaveLength(2);
    expect(rec.history).toHaveLength(1);
  });

  test("pilot selection capped at two", () => {
    expect(canSelectPilot(["a", "b"], "c")).toBe(false);
    expect(canSelectPilot(["a", "b"], "a")).toBe(true);
    expect(canSelectPilot(["a"], "b")).toBe(true);
  });

  test("connected/production modes locked without integrations and approval", () => {
    const g = modeGates(0, false);
    expect(g.find((m) => m.mode === "CONNECTED")!.available).toBe(false);
    expect(g.find((m) => m.mode === "PRODUCTION")!.available).toBe(false);
    expect(modeGates(1, true).every((m) => m.available)).toBe(true);
  });
});
