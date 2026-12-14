import type { MarketInput, OpexAssumption, ProductAssumption } from "./finance";

/**
 * Default hypotheses for the simulators. ALL values are illustrative placeholders,
 * editable in the UI, and must be replaced with validated data.
 */
export const DEFAULT_PRODUCTS: ProductAssumption[] = [
  {
    id: "trade",
    name: "PAY MEX TRADE",
    priceMonthly: 900,
    implementationFee: 3_000,
    infraCostMonthly: 60,
    supportCostMonthly: 140,
    clients: { conservador: 10, base: 30, agresivo: 80 },
  },
  {
    id: "safe",
    name: "SAFE / FX SHIELD",
    priceMonthly: 1_500,
    implementationFee: 6_000,
    infraCostMonthly: 120,
    supportCostMonthly: 200,
    clients: { conservador: 5, base: 15, agresivo: 40 },
  },
  {
    id: "treasury",
    name: "BANK / TREASURY",
    priceMonthly: 1_200,
    implementationFee: 5_000,
    infraCostMonthly: 90,
    supportCostMonthly: 160,
    clients: { conservador: 5, base: 12, agresivo: 30 },
  },
  {
    id: "solution",
    name: "PAY MEX SOLUTION",
    priceMonthly: 2_500,
    implementationFee: 25_000,
    infraCostMonthly: 250,
    supportCostMonthly: 600,
    clients: { conservador: 3, base: 8, agresivo: 20 },
  },
  {
    id: "kiilonova",
    name: "KIILONOVA ENGINE",
    priceMonthly: 4_000,
    implementationFee: 30_000,
    infraCostMonthly: 600,
    supportCostMonthly: 700,
    clients: { conservador: 2, base: 6, agresivo: 15 },
  },
  {
    id: "quant",
    name: "QUANT RESEARCH OS (licencia a fondos)",
    priceMonthly: 8_000,
    implementationFee: 40_000,
    infraCostMonthly: 1_200,
    supportCostMonthly: 1_000,
    clients: { conservador: 0, base: 2, agresivo: 6 },
  },
];

export const DEFAULT_OPEX: OpexAssumption = {
  engineering: 480_000,
  salesMarketing: 180_000,
  generalAdmin: 120_000,
};

/**
 * Reference market. TAM default ≈ Mexican imports from China (order of magnitude
 * reported by official Mexican trade statistics for 2024). Must be verified against
 * INEGI / Secretaría de Economía before external use.
 */
export const DEFAULT_MARKET: MarketInput = {
  tam: 130_000_000_000,
  samShare: 0.08,
  takeRate: 0.012,
  avgGoodsPerClient: 1_500_000,
  subscriptionMonthly: 900,
  servicesPerClient: 3_000,
  variableCostShare: 0.45,
  fixedOpex: 1_500_000,
  workingCapitalDays: 0,
};
