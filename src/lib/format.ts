const nf = (digits: number) => new Intl.NumberFormat("es-MX", { maximumFractionDigits: digits, minimumFractionDigits: digits });

export function fmtNum(v: number | null | undefined, digits = 0): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return nf(digits).format(v);
}

export function fmtPct(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return `${nf(digits).format(v * 100)}%`;
}

export function fmtMoney(v: number | null | undefined, digits = 0, currency = "MXN"): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return `${nf(digits).format(v)} ${currency}`;
}

export function fmtBps(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return `${nf(1).format(v)} bps`;
}
