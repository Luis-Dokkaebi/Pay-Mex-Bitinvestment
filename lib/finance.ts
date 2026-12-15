/**
 * Pure financial helpers for the PAY MEX GIL simulators.
 * Every input is an editable hypothesis; nothing here is audited data.
 */

export type Scenario = "conservador" | "base" | "agresivo";

export interface ProductAssumption {
  id: string;
  name: string;
  /** Monthly subscription / license price per client (USD). */
  priceMonthly: number;
  /** One-off implementation fee per new client (USD). */
  implementationFee: number;
  /** Direct infra + compute cost per client per month (USD). */
  infraCostMonthly: number;
  /** Direct support / delivery staff cost per client per month (USD). */
  supportCostMonthly: number;
  /** Paying clients at year end, by scenario. */
  clients: Record<Scenario, number>;
}

export interface OpexAssumption {
  /** Annual R&D / engineering payroll (USD). */
  engineering: number;
  /** Annual sales & marketing (USD). */
  salesMarketing: number;
  /** Annual G&A: legal, compliance, admin (USD). */
  generalAdmin: number;
}

export interface ProductResult {
  id: string;
  name: string;
  clients: number;
  mrr: number;
  arr: number;
  servicesRevenue: number;
  revenue: number;
  directCosts: number;
  grossProfit: number;
  grossMargin: number;
}

export interface PnlResult {
  products: ProductResult[];
  mrr: number;
  arr: number;
  servicesRevenue: number;
  revenue: number;
  directCosts: number;
  grossProfit: number;
  grossMargin: number;
  opex: number;
  ebitda: number;
  ebitdaMargin: number;
}

export const safeDiv = (a: number, b: number): number => (b === 0 ? 0 : a / b);

export function productPnl(p: ProductAssumption, scenario: Scenario): ProductResult {
  const clients = Math.max(0, p.clients[scenario]);
  const mrr = clients * p.priceMonthly;
  const arr = mrr * 12;
  const servicesRevenue = clients * p.implementationFee;
  const revenue = arr + servicesRevenue;
  const directCosts = clients * (p.infraCostMonthly + p.supportCostMonthly) * 12;
  const grossProfit = revenue - directCosts;
  return {
    id: p.id,
    name: p.name,
    clients,
    mrr,
    arr,
    servicesRevenue,
    revenue,
    directCosts,
    grossProfit,
    grossMargin: safeDiv(grossProfit, revenue),
  };
}

export function companyPnl(
  products: ProductAssumption[],
  opex: OpexAssumption,
  scenario: Scenario,
): PnlResult {
  const rows = products.map((p) => productPnl(p, scenario));
  const sum = (k: "mrr" | "arr" | "servicesRevenue" | "revenue" | "directCosts" | "grossProfit") =>
    rows.reduce((acc, r) => acc + r[k], 0);
  const revenue = sum("revenue");
  const grossProfit = sum("grossProfit");
  const totalOpex = opex.engineering + opex.salesMarketing + opex.generalAdmin;
  const ebitda = grossProfit - totalOpex;
  return {
    products: rows,
    mrr: sum("mrr"),
    arr: sum("arr"),
    servicesRevenue: sum("servicesRevenue"),
    revenue,
    directCosts: sum("directCosts"),
    grossProfit,
    grossMargin: safeDiv(grossProfit, revenue),
    opex: totalOpex,
    ebitda,
    ebitdaMargin: safeDiv(ebitda, revenue),
  };
}

/* ---------- Unit economics ---------- */

export interface UnitEconomicsInput {
  arpaMonthly: number;
  grossMargin: number; // 0..1
  monthlyChurn: number; // 0..1
  cac: number;
}

export interface UnitEconomicsResult {
  ltv: number;
  ltvToCac: number;
  cacPaybackMonths: number;
  lifetimeMonths: number;
}

export function unitEconomics(i: UnitEconomicsInput): UnitEconomicsResult {
  const monthlyGrossProfit = i.arpaMonthly * i.grossMargin;
  const lifetimeMonths = safeDiv(1, i.monthlyChurn);
  const ltv = monthlyGrossProfit * lifetimeMonths;
  return {
    ltv,
    ltvToCac: safeDiv(ltv, i.cac),
    cacPaybackMonths: safeDiv(i.cac, monthlyGrossProfit),
    lifetimeMonths,
  };
}

/* ---------- Mexico–China market model ---------- */

export interface MarketInput {
  /** Total goods value of the reference market (USD). */
  tam: number;
  /** Share of TAM that PAY MEX can serve (0..1). */
  samShare: number;
  /** Take rate on goods value coordinated (0..1). */
  takeRate: number;
  /** Average goods value per importing client per year (USD). */
  avgGoodsPerClient: number;
  /** Subscription per client per month (USD). */
  subscriptionMonthly: number;
  /** Services revenue per client per year (USD). */
  servicesPerClient: number;
  /** Variable cost as share of transaction revenue (0..1). */
  variableCostShare: number;
  /** Fixed annual operating costs (USD). */
  fixedOpex: number;
  /** Days of goods value financed as working capital, if PAY MEX pre-funds (0 = none). */
  workingCapitalDays: number;
}

export interface MarketResult {
  penetration: number;
  sam: number;
  goodsProcessed: number;
  clients: number;
  transactionRevenue: number;
  subscriptionRevenue: number;
  servicesRevenue: number;
  revenue: number;
  variableCosts: number;
  grossProfit: number;
  grossMargin: number;
  ebitda: number;
  workingCapital: number;
}

export function marketScenario(i: MarketInput, penetration: number): MarketResult {
  const sam = i.tam * i.samShare;
  const goodsProcessed = sam * penetration;
  const clients = Math.round(safeDiv(goodsProcessed, i.avgGoodsPerClient));
  const transactionRevenue = goodsProcessed * i.takeRate;
  const subscriptionRevenue = clients * i.subscriptionMonthly * 12;
  const servicesRevenue = clients * i.servicesPerClient;
  const revenue = transactionRevenue + subscriptionRevenue + servicesRevenue;
  const variableCosts = transactionRevenue * i.variableCostShare;
  const grossProfit = revenue - variableCosts;
  return {
    penetration,
    sam,
    goodsProcessed,
    clients,
    transactionRevenue,
    subscriptionRevenue,
    servicesRevenue,
    revenue,
    variableCosts,
    grossProfit,
    grossMargin: safeDiv(grossProfit, revenue),
    ebitda: grossProfit - i.fixedOpex,
    workingCapital: (goodsProcessed * i.workingCapitalDays) / 365,
  };
}

export const PENETRATIONS = [0.001, 0.005, 0.01, 0.03, 0.05, 0.1, 0.3] as const;

/* ---------- Valuation & dilution ---------- */

export interface Holder {
  name: string;
  shares: number;
}

export interface RoundInput {
  preMoney: number;
  newCapital: number;
  /** Post-money option pool target (0..1), created pre-money (dilutes existing holders only). */
  optionPoolPost: number;
  holders: Holder[];
}

export interface CapRow {
  name: string;
  sharesBefore: number;
  pctBefore: number;
  sharesAfter: number;
  pctAfter: number;
}

export interface RoundResult {
  postMoney: number;
  dilution: number;
  pricePerShare: number;
  newInvestorShares: number;
  poolShares: number;
  table: CapRow[];
}

export function priceRound(i: RoundInput): RoundResult {
  const postMoney = i.preMoney + i.newCapital;
  const dilution = safeDiv(i.newCapital, postMoney);
  const existing = i.holders.reduce((a, h) => a + h.shares, 0);
  // Fully diluted post-money shares F: existing + pool + investor = F,
  // investor = dilution * F, pool = optionPoolPost * F.
  const remaining = 1 - dilution - i.optionPoolPost;
  const fullyDiluted = remaining > 0 ? existing / remaining : existing;
  const newInvestorShares = fullyDiluted * dilution;
  const poolShares = fullyDiluted * i.optionPoolPost;
  const pricePerShare = safeDiv(i.newCapital, newInvestorShares);

  const table: CapRow[] = [
    ...i.holders.map((h) => ({
      name: h.name,
      sharesBefore: h.shares,
      pctBefore: safeDiv(h.shares, existing),
      sharesAfter: h.shares,
      pctAfter: safeDiv(h.shares, fullyDiluted),
    })),
    {
      name: "Pool de opciones (nuevo)",
      sharesBefore: 0,
      pctBefore: 0,
      sharesAfter: poolShares,
      pctAfter: safeDiv(poolShares, fullyDiluted),
    },
    {
      name: "Inversionista Serie A",
      sharesBefore: 0,
      pctBefore: 0,
      sharesAfter: newInvestorShares,
      pctAfter: safeDiv(newInvestorShares, fullyDiluted),
    },
  ];

  return { postMoney, dilution, pricePerShare, newInvestorShares, poolShares, table };
}

/* ---------- Internal value for the fund (kept separate from startup revenue) ---------- */

export interface InternalValueInput {
  hoursSavedPerMonth: number;
  loadedCostPerHour: number;
  avoidedToolingPerYear: number;
  /** Estimated execution-cost reduction in basis points over traded notional. */
  executionSavingsBps: number;
  annualTradedNotional: number;
}

export interface InternalValueResult {
  laborSavings: number;
  toolingSavings: number;
  executionSavings: number;
  total: number;
}

export function internalValue(i: InternalValueInput): InternalValueResult {
  const laborSavings = i.hoursSavedPerMonth * i.loadedCostPerHour * 12;
  const executionSavings = (i.executionSavingsBps / 10_000) * i.annualTradedNotional;
  return {
    laborSavings,
    toolingSavings: i.avoidedToolingPerYear,
    executionSavings,
    total: laborSavings + i.avoidedToolingPerYear + executionSavings,
  };
}
