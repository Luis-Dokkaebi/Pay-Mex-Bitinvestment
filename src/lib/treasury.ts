export interface CccInput {
  inventoryDays: number; // DIO
  receivableDays: number; // DSO
  payableDays: number; // DPO
}

/** Cash conversion cycle = DIO + DSO - DPO. */
export function cashConversionCycle(i: CccInput): number {
  for (const [k, v] of Object.entries(i)) if (!(v >= 0) || !Number.isFinite(v)) throw new Error(`${k} must be a non-negative number`);
  return i.inventoryDays + i.receivableDays - i.payableDays;
}

export interface CashFlowItem {
  id: string;
  label: string;
  week: number; // 1-based week index
  amount: number; // + inflow, - outflow
  certainty: "CONFIRMED" | "PROBABLE" | "HYPOTHESIS";
}

export interface LiquidityPoint {
  week: number;
  inflow: number;
  outflow: number;
  closing: number;
  belowMinimum: boolean;
}

const CERTAINTY_WEIGHT: Record<CashFlowItem["certainty"], number> = { CONFIRMED: 1, PROBABLE: 0.75, HYPOTHESIS: 0.4 };

/** Probability-weighted weekly liquidity forecast. */
export function liquidityForecast(opening: number, items: readonly CashFlowItem[], weeks: number, minimumCash: number): LiquidityPoint[] {
  if (!Number.isInteger(weeks) || weeks < 1 || weeks > 52) throw new Error("weeks must be an integer within [1, 52]");
  let balance = opening;
  return Array.from({ length: weeks }, (_, idx) => {
    const week = idx + 1;
    const wk = items.filter((it) => it.week === week);
    const inflow = wk.filter((x) => x.amount > 0).reduce((a, x) => a + x.amount * CERTAINTY_WEIGHT[x.certainty], 0);
    const outflow = wk.filter((x) => x.amount < 0).reduce((a, x) => a + x.amount, 0); // outflows not discounted (prudence)
    balance = balance + inflow + outflow;
    return { week, inflow, outflow, closing: balance, belowMinimum: balance < minimumCash };
  });
}

export interface LedgerEntry {
  id: string;
  date: string;
  amount: number;
  reference: string;
}

export interface ReconciliationResult {
  matched: { bank: LedgerEntry; book: LedgerEntry }[];
  unmatchedBank: LedgerEntry[];
  unmatchedBook: LedgerEntry[];
}

/** Assisted reconciliation: exact amount + reference match first, then amount within tolerance and date window. Human review required. */
export function reconcile(bank: readonly LedgerEntry[], book: readonly LedgerEntry[], tolerance = 0.01, dayWindow = 3): ReconciliationResult {
  const usedBook = new Set<string>();
  const matched: ReconciliationResult["matched"] = [];
  const unmatchedBank: LedgerEntry[] = [];
  const dayDiff = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000;
  for (const b of bank) {
    const exact = book.find((k) => !usedBook.has(k.id) && k.reference === b.reference && Math.abs(k.amount - b.amount) <= tolerance);
    const fuzzy = exact ?? book.find((k) => !usedBook.has(k.id) && Math.abs(k.amount - b.amount) <= tolerance && dayDiff(k.date, b.date) <= dayWindow);
    if (fuzzy) {
      usedBook.add(fuzzy.id);
      matched.push({ bank: b, book: fuzzy });
    } else unmatchedBank.push(b);
  }
  return { matched, unmatchedBank, unmatchedBook: book.filter((k) => !usedBook.has(k.id)) };
}
