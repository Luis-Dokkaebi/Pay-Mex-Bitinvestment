export type ExecutionAlgo = "TWAP" | "VWAP" | "POV";

export interface ExecutionInput {
  algo: ExecutionAlgo;
  orderQty: number;
  buckets: number;
  /** Simulated market volume profile per bucket (same length as buckets). */
  volumeProfile: number[];
  /** Simulated price per bucket. */
  prices: number[];
  arrivalPrice: number;
  /** Participation rate for POV (0..1). */
  participation: number;
  /** Square-root impact coefficient (bps * sqrt(participation)). */
  impactCoeffBps: number;
  spreadBps: number;
}

export interface ExecutionResult {
  schedule: number[];
  fillPrices: number[];
  avgPrice: number;
  vwapBenchmark: number;
  implementationShortfallBps: number;
  vsVwapBps: number;
  unfilledQty: number;
}

export function buildSchedule(input: ExecutionInput): number[] {
  const { algo, orderQty, buckets, volumeProfile, participation } = input;
  if (buckets < 1 || volumeProfile.length !== buckets) throw new Error("buildSchedule: volumeProfile length must equal buckets");
  if (orderQty <= 0) throw new Error("buildSchedule: orderQty must be > 0");
  if (algo === "TWAP") return Array.from({ length: buckets }, () => orderQty / buckets);
  if (algo === "VWAP") {
    const total = volumeProfile.reduce((a, v) => a + v, 0);
    if (total <= 0) throw new Error("buildSchedule: volume profile total must be > 0");
    return volumeProfile.map((v) => (orderQty * v) / total);
  }
  if (!(participation > 0 && participation <= 0.5)) throw new Error("buildSchedule: participation must be within (0, 0.5]");
  let remaining = orderQty;
  return volumeProfile.map((v) => {
    const q = Math.min(remaining, v * participation);
    remaining -= q;
    return q;
  });
}

/** SIMULATED buy execution with half-spread + square-root market impact. No real orders are ever sent. */
export function simulateExecution(input: ExecutionInput): ExecutionResult {
  if (input.prices.length !== input.buckets) throw new Error("simulateExecution: prices length must equal buckets");
  const schedule = buildSchedule(input);
  const fillPrices = schedule.map((q, i) => {
    const vol = input.volumeProfile[i] || 1;
    const pov = q / vol;
    const impactBps = input.impactCoeffBps * Math.sqrt(Math.max(0, pov)) + input.spreadBps / 2;
    return input.prices[i] * (1 + impactBps / 10_000);
  });
  const filled = schedule.reduce((a, q) => a + q, 0);
  const avgPrice = filled === 0 ? 0 : schedule.reduce((a, q, i) => a + q * fillPrices[i], 0) / filled;
  const totalVol = input.volumeProfile.reduce((a, v) => a + v, 0);
  const vwapBenchmark = input.volumeProfile.reduce((a, v, i) => a + v * input.prices[i], 0) / totalVol;
  return {
    schedule,
    fillPrices,
    avgPrice,
    vwapBenchmark,
    implementationShortfallBps: filled === 0 ? 0 : ((avgPrice - input.arrivalPrice) / input.arrivalPrice) * 10_000,
    vsVwapBps: filled === 0 ? 0 : ((avgPrice - vwapBenchmark) / vwapBenchmark) * 10_000,
    unfilledQty: Math.max(0, input.orderQty - filled),
  };
}

/** Intraday U-shaped volume profile (SIMULATED). */
export function uShapedProfile(buckets: number, base = 1000): number[] {
  return Array.from({ length: buckets }, (_, i) => {
    const x = buckets === 1 ? 0 : (i / (buckets - 1)) * 2 - 1;
    return base * (0.6 + 0.9 * x * x);
  });
}
