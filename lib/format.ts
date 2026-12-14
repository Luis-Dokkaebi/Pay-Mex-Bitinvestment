/**
 * Deterministic number formatting (no Intl/ICU), so server-rendered HTML and the
 * browser produce identical text and React hydration never mismatches.
 */

const MINUS = "−";

function groupThousands(intDigits: string): string {
  return intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function trimZero(fixed: string): string {
  return fixed.endsWith(".0") ? fixed.slice(0, -2) : fixed;
}

export function compactNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const sign = value < 0 ? MINUS : "";
  const a = Math.abs(value);
  if (a >= 1e9) return `${sign}${trimZero((a / 1e9).toFixed(1))} mil M`;
  if (a >= 1e6) return `${sign}${trimZero((a / 1e6).toFixed(1))} M`;
  if (a >= 1e3) return `${sign}${trimZero((a / 1e3).toFixed(1))} k`;
  return `${sign}${Math.round(a)}`;
}

export function int(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const sign = value < 0 ? MINUS : "";
  return `${sign}${groupThousands(Math.round(Math.abs(value)).toString())}`;
}

export function usd(value: number, compact = true): string {
  if (!Number.isFinite(value)) return "—";
  return `USD ${compact ? compactNumber(value) : int(value)}`;
}

export function mxn(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `MXN ${compactNumber(value)}`;
}

export function pct(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "—";
  return `${(value * 100).toFixed(digits)}%`;
}
