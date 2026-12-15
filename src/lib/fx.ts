import { createRng, normal } from "./random";
import { quantile, mean } from "./stats";

export interface FxExposure {
  id: string;
  currency: string;
  /** Amount in foreign currency. Positive = receivable / long, negative = payable / short. */
  amount: number;
  maturityDays: number;
}

export interface FxSimulationInput {
  spot: number;
  annualVol: number; // e.g. 0.12
  annualDrift: number; // e.g. 0
  horizonDays: number;
  paths: number;
  seed: number;
  /** Fraction of net exposure covered by a SIMULATED forward at `forwardRate`. 0..1 */
  hedgeRatio: number;
  forwardRate: number;
}

export interface FxSimulationResult {
  terminalRates: number[];
  pnlUnhedged: number[];
  pnlHedged: number[];
  varUnhedged: number;
  cvarUnhedged: number;
  varHedged: number;
  cvarHedged: number;
  percentiles: { p5: number; p50: number; p95: number };
}

export function validateFxInput(i: FxSimulationInput): string[] {
  const e: string[] = [];
  if (!(i.spot > 0)) e.push("spot must be > 0");
  if (!(i.annualVol >= 0 && i.annualVol <= 2)) e.push("annualVol must be within [0, 2]");
  if (!(i.horizonDays >= 1 && i.horizonDays <= 730)) e.push("horizonDays must be within [1, 730]");
  if (!(Number.isInteger(i.paths) && i.paths >= 100 && i.paths <= 20000)) e.push("paths must be an integer within [100, 20000]");
  if (!(i.hedgeRatio >= 0 && i.hedgeRatio <= 1)) e.push("hedgeRatio must be within [0, 1]");
  if (!(i.forwardRate > 0)) e.push("forwardRate must be > 0");
  return e;
}

export function netExposure(exposures: readonly FxExposure[]): number {
  return exposures.reduce((acc, x) => acc + x.amount, 0);
}

/** Sensitivity of local-currency value to a +/- shock in the FX rate. */
export function fxSensitivity(netForeign: number, spot: number, shocks: readonly number[]): { shock: number; pnl: number }[] {
  return shocks.map((s) => ({ shock: s, pnl: netForeign * spot * s }));
}

/** Geometric Brownian motion Monte Carlo on the FX rate; P&L in local currency vs. spot. SIMULATION ONLY. */
export function simulateFx(netForeign: number, input: FxSimulationInput): FxSimulationResult {
  const errors = validateFxInput(input);
  if (errors.length > 0) throw new Error(errors.join("; "));
  const rng = createRng(input.seed);
  const t = input.horizonDays / 365;
  const drift = (input.annualDrift - 0.5 * input.annualVol ** 2) * t;
  const diffusion = input.annualVol * Math.sqrt(t);
  const hedged = netForeign * input.hedgeRatio;
  const terminalRates: number[] = [];
  const pnlUnhedged: number[] = [];
  const pnlHedged: number[] = [];
  for (let p = 0; p < input.paths; p += 1) {
    const st = input.spot * Math.exp(drift + diffusion * normal(rng));
    const unhedged = netForeign * (st - input.spot);
    // Short forward on the hedged notional: payoff at maturity = h * (F - S_T).
    const hedgeLeg = hedged * (input.forwardRate - st);
    terminalRates.push(st);
    pnlUnhedged.push(unhedged);
    pnlHedged.push(unhedged + hedgeLeg);
  }
  const tail = (xs: number[]) => {
    const q = quantile(xs, 0.05);
    const t5 = xs.filter((x) => x <= q);
    return { var: Math.max(0, -q), cvar: Math.max(0, -mean(t5)) };
  };
  const u = tail(pnlUnhedged);
  const h = tail(pnlHedged);
  return {
    terminalRates,
    pnlUnhedged,
    pnlHedged,
    varUnhedged: u.var,
    cvarUnhedged: u.cvar,
    varHedged: h.var,
    cvarHedged: h.cvar,
    percentiles: { p5: quantile(terminalRates, 0.05), p50: quantile(terminalRates, 0.5), p95: quantile(terminalRates, 0.95) },
  };
}
