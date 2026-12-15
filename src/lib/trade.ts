export interface LandedCostInput {
  fobValue: number; // supplier price in foreign currency
  fxRate: number; // local per foreign
  freight: number; // local currency
  insurance: number; // local currency
  dutyRate: number; // ad-valorem on customs value (0..1)
  otherTaxesRate: number; // applied on customs value + duty (0..1), e.g. VAT-like
  brokerage: number; // local currency
  inlandLogistics: number; // local currency
  units: number;
}

export interface LandedCostResult {
  goodsLocal: number;
  customsValue: number;
  duty: number;
  otherTaxes: number;
  total: number;
  perUnit: number;
  breakdown: { label: string; value: number }[];
}

export function validateLandedCost(i: LandedCostInput): string[] {
  const e: string[] = [];
  const nonNeg: (keyof LandedCostInput)[] = ["fobValue", "freight", "insurance", "brokerage", "inlandLogistics"];
  nonNeg.forEach((k) => {
    if (!(i[k] >= 0) || !Number.isFinite(i[k])) e.push(`${k} must be >= 0`);
  });
  if (!(i.fxRate > 0)) e.push("fxRate must be > 0");
  if (!(i.dutyRate >= 0 && i.dutyRate <= 1)) e.push("dutyRate must be within [0, 1]");
  if (!(i.otherTaxesRate >= 0 && i.otherTaxesRate <= 1)) e.push("otherTaxesRate must be within [0, 1]");
  if (!(Number.isInteger(i.units) && i.units >= 1)) e.push("units must be an integer >= 1");
  return e;
}

/** Simplified landed cost (CIF basis). Real tariff classification requires a licensed customs broker. */
export function landedCost(i: LandedCostInput): LandedCostResult {
  const errors = validateLandedCost(i);
  if (errors.length > 0) throw new Error(errors.join("; "));
  const goodsLocal = i.fobValue * i.fxRate;
  const customsValue = goodsLocal + i.freight + i.insurance;
  const duty = customsValue * i.dutyRate;
  const otherTaxes = (customsValue + duty) * i.otherTaxesRate;
  const total = customsValue + duty + otherTaxes + i.brokerage + i.inlandLogistics;
  return {
    goodsLocal,
    customsValue,
    duty,
    otherTaxes,
    total,
    perUnit: total / i.units,
    breakdown: [
      { label: "Mercancía (FOB × FX)", value: goodsLocal },
      { label: "Flete", value: i.freight },
      { label: "Seguro", value: i.insurance },
      { label: "Arancel", value: duty },
      { label: "Otros impuestos", value: otherTaxes },
      { label: "Agente aduanal", value: i.brokerage },
      { label: "Logística interna", value: i.inlandLogistics },
    ],
  };
}

export interface SupplierQuote {
  supplier: string;
  landed: LandedCostInput;
  leadTimeDays: number;
  documentRisk: number; // 0..1 (HYPOTHESIS score)
}

export function rankQuotes(quotes: readonly SupplierQuote[], leadTimeWeight = 0.002, riskWeight = 0.1) {
  return quotes
    .map((q) => {
      const lc = landedCost(q.landed);
      const score = lc.perUnit * (1 + leadTimeWeight * q.leadTimeDays + riskWeight * q.documentRisk);
      return { supplier: q.supplier, perUnit: lc.perUnit, leadTimeDays: q.leadTimeDays, documentRisk: q.documentRisk, riskAdjustedPerUnit: score };
    })
    .sort((a, b) => a.riskAdjustedPerUnit - b.riskAdjustedPerUnit);
}
