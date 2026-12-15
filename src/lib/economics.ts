import { z } from "zod";

/**
 * Venture economics simulator. Every number is a user-entered assumption (SIMULATED), never a reported result.
 * GMV is tracked separately and is never counted as revenue.
 */
export const ventureAssumptionsSchema = z.object({
  potentialClients: z.number().int().min(0).max(1_000_000),
  pilots: z.number().int().min(0).max(10_000),
  conversionRate: z.number().min(0).max(1),
  implementationPrice: z.number().min(0),
  monthlySubscription: z.number().min(0),
  annualLicense: z.number().min(0),
  servicesRevenue: z.number().min(0),
  directCosts: z.object({
    cloud: z.number().min(0),
    data: z.number().min(0),
    licenses: z.number().min(0),
    support: z.number().min(0),
  }),
  operatingExpenses: z.object({
    personnel: z.number().min(0),
    sales: z.number().min(0),
    compliance: z.number().min(0),
  }),
  cac: z.number().min(0),
  monthlyChurn: z.number().min(0).max(1),
  gmv: z.number().min(0),
  intragroupRevenue: z.number().min(0),
  cashOnHand: z.number().min(0),
});

export type VentureAssumptions = z.infer<typeof ventureAssumptionsSchema>;

export const EMPTY_ASSUMPTIONS: VentureAssumptions = {
  potentialClients: 0,
  pilots: 0,
  conversionRate: 0,
  implementationPrice: 0,
  monthlySubscription: 0,
  annualLicense: 0,
  servicesRevenue: 0,
  directCosts: { cloud: 0, data: 0, licenses: 0, support: 0 },
  operatingExpenses: { personnel: 0, sales: 0, compliance: 0 },
  cac: 0,
  monthlyChurn: 0,
  gmv: 0,
  intragroupRevenue: 0,
  cashOnHand: 0,
};

/** Clearly synthetic example values. Labeled SIMULATED in UI. */
export const SIMULATED_EXAMPLE: VentureAssumptions = {
  potentialClients: 100,
  pilots: 10,
  conversionRate: 0.3,
  implementationPrice: 1000,
  monthlySubscription: 100,
  annualLicense: 0,
  servicesRevenue: 0,
  directCosts: { cloud: 1000, data: 0, licenses: 0, support: 1000 },
  operatingExpenses: { personnel: 5000, sales: 1000, compliance: 0 },
  cac: 500,
  monthlyChurn: 0.02,
  gmv: 0,
  intragroupRevenue: 0,
  cashOnHand: 10000,
};

export type Scenario = "conservative" | "base" | "expansive";

export const SCENARIO_FACTORS: Record<Scenario, { conversion: number; price: number; churn: number; cost: number }> = {
  conservative: { conversion: 0.5, price: 0.85, churn: 1.5, cost: 1.15 },
  base: { conversion: 1, price: 1, churn: 1, cost: 1 },
  expansive: { conversion: 1.5, price: 1.1, churn: 0.75, cost: 1.05 },
};

export interface VentureOutputs {
  payingCustomers: number;
  recurringRevenueAnnual: number;
  nonRecurringRevenue: number;
  revenue: number;
  mrr: number;
  arr: number;
  gmv: number;
  directCosts: number;
  grossProfit: number;
  grossMargin: number | null;
  operatingExpenses: number;
  ebitda: number;
  arpaMonthly: number;
  ltv: number | null;
  ltvToCac: number | null;
  cacPaybackMonths: number | null;
  monthlyBurn: number;
  runwayMonths: number | null;
}

const sum = (o: Record<string, number>) => Object.values(o).reduce((a, v) => a + v, 0);

export function applyScenario(a: VentureAssumptions, scenario: Scenario): VentureAssumptions {
  const f = SCENARIO_FACTORS[scenario];
  const scaleCosts = <T extends Record<string, number>>(o: T): T =>
    Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v * f.cost])) as T;
  return {
    ...a,
    conversionRate: Math.min(1, a.conversionRate * f.conversion),
    implementationPrice: a.implementationPrice * f.price,
    monthlySubscription: a.monthlySubscription * f.price,
    annualLicense: a.annualLicense * f.price,
    monthlyChurn: Math.min(1, a.monthlyChurn * f.churn),
    directCosts: scaleCosts(a.directCosts),
    operatingExpenses: scaleCosts(a.operatingExpenses),
  };
}

/** Annual (12-month) view for a single venture. */
export function computeVenture(input: VentureAssumptions): VentureOutputs {
  const a = ventureAssumptionsSchema.parse(input);
  if (a.pilots > a.potentialClients && a.potentialClients > 0) throw new Error("pilots cannot exceed potential clients");
  const payingCustomers = Math.round(a.pilots * a.conversionRate);
  const mrr = payingCustomers * (a.monthlySubscription + a.annualLicense / 12);
  const recurringRevenueAnnual = mrr * 12;
  const nonRecurringRevenue = payingCustomers * a.implementationPrice + a.servicesRevenue;
  const revenue = recurringRevenueAnnual + nonRecurringRevenue;
  const directCosts = sum(a.directCosts);
  const operatingExpenses = sum(a.operatingExpenses);
  const grossProfit = revenue - directCosts;
  const grossMargin = revenue > 0 ? grossProfit / revenue : null;
  const ebitda = revenue - directCosts - operatingExpenses;
  const arpaMonthly = payingCustomers > 0 ? mrr / payingCustomers : 0;
  const gmForUnitEconomics = grossMargin === null ? 0 : Math.max(0, grossMargin);
  const contribution = arpaMonthly * gmForUnitEconomics;
  const ltv = a.monthlyChurn > 0 && arpaMonthly > 0 ? contribution / a.monthlyChurn : null;
  const ltvToCac = ltv !== null && a.cac > 0 ? ltv / a.cac : null;
  const cacPaybackMonths = contribution > 0 && a.cac > 0 ? a.cac / contribution : null;
  const monthlyBurn = Math.max(0, -ebitda / 12);
  const runwayMonths = monthlyBurn > 0 ? a.cashOnHand / monthlyBurn : null;
  return {
    payingCustomers,
    recurringRevenueAnnual,
    nonRecurringRevenue,
    revenue,
    mrr,
    arr: mrr * 12,
    gmv: a.gmv,
    directCosts,
    grossProfit,
    grossMargin,
    operatingExpenses,
    ebitda,
    arpaMonthly,
    ltv,
    ltvToCac,
    cacPaybackMonths,
    monthlyBurn,
    runwayMonths,
  };
}

export interface ConsolidatedOutputs {
  revenue: number;
  intragroupEliminated: number;
  directCosts: number;
  operatingExpenses: number;
  grossMargin: number | null;
  ebitda: number;
  mrr: number;
  arr: number;
  gmv: number;
}

/**
 * Consolidation: intragroup revenue is eliminated from revenue AND from the buying venture's costs
 * (assumed booked as direct cost), so consolidated EBITDA is unaffected while revenue is not double counted.
 * Intragroup revenue is assumed non-recurring-agnostic and is removed from MRR proportionally if it exceeds non-recurring revenue.
 */
export function consolidate(ventures: readonly VentureAssumptions[]): ConsolidatedOutputs {
  const outs = ventures.map(computeVenture);
  const intragroup = ventures.reduce((a, v) => a + v.intragroupRevenue, 0);
  const grossRevenue = outs.reduce((a, o) => a + o.revenue, 0);
  if (intragroup > grossRevenue) throw new Error("intragroup revenue cannot exceed total revenue");
  const revenue = grossRevenue - intragroup;
  const directCosts = Math.max(0, outs.reduce((a, o) => a + o.directCosts, 0) - intragroup);
  const operatingExpenses = outs.reduce((a, o) => a + o.operatingExpenses, 0);
  const grossRecurring = outs.reduce((a, o) => a + o.recurringRevenueAnnual, 0);
  const intragroupRecurring = grossRevenue === 0 ? 0 : intragroup * (grossRecurring / grossRevenue);
  const arr = grossRecurring - intragroupRecurring;
  return {
    revenue,
    intragroupEliminated: intragroup,
    directCosts,
    operatingExpenses,
    grossMargin: revenue > 0 ? (revenue - directCosts) / revenue : null,
    ebitda: revenue - directCosts - operatingExpenses,
    mrr: arr / 12,
    arr,
    gmv: outs.reduce((a, o) => a + o.gmv, 0),
  };
}

/** Net Dollar Retention over a period. */
export function netDollarRetention(startMrr: number, expansion: number, contraction: number, churned: number): number | null {
  if (startMrr <= 0) return null;
  if ([expansion, contraction, churned].some((v) => v < 0)) throw new Error("NDR components must be >= 0");
  return (startMrr + expansion - contraction - churned) / startMrr;
}
