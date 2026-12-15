export interface ColumnProfile {
  name: string;
  completeness: number;
  distinct: number;
  invalid: number;
  needsTrim: number;
}

export interface CsvProfile {
  rows: number;
  columns: ColumnProfile[];
  duplicateKeys: number;
  uniqueness: number;
  error?: string;
}

const MAX_ROWS = 5000;

/** Minimal CSV split (no quoted commas). Sufficient for profiling demos; production uses a full parser. */
export function parseCsv(text: string): string[][] {
  return text.split(/\r?\n/).filter((l) => l.trim() !== "").map((l) => l.split(","));
}

function validator(column: string): ((v: string) => boolean) | null {
  const c = column.toLowerCase();
  if (c.includes("email")) return (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  if (c.includes("fecha") || c.includes("date")) return (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
  if (c === "pais" || c === "país" || c === "country") return (v) => /^[A-Z]{2}$/.test(v);
  return null;
}

export function profileCsv(text: string, keyColumn: string): CsvProfile {
  const rows = parseCsv(text);
  if (rows.length < 2) return { rows: 0, columns: [], duplicateKeys: 0, uniqueness: 0, error: "Se requiere encabezado y al menos una fila." };
  if (rows.length - 1 > MAX_ROWS) return { rows: 0, columns: [], duplicateKeys: 0, uniqueness: 0, error: `Máximo ${MAX_ROWS} filas.` };
  const [header, ...data] = rows;
  const columns = header.map((name, ci) => {
    const values = data.map((r) => r[ci] ?? "");
    const filled = values.filter((v) => v.trim() !== "");
    const check = validator(name.trim());
    return {
      name: name.trim(),
      completeness: filled.length / values.length,
      distinct: new Set(filled.map((v) => v.trim().toLowerCase())).size,
      invalid: check ? filled.filter((v) => !check(v.trim())).length : 0,
      needsTrim: filled.filter((v) => v !== v.trim() || /\s{2,}/.test(v)).length,
    };
  });
  const keyIdx = header.findIndex((h) => h.trim() === keyColumn.trim());
  if (keyIdx < 0) return { rows: data.length, columns, duplicateKeys: 0, uniqueness: 0, error: `Columna clave "${keyColumn}" no existe.` };
  const keys = data.map((r) => (r[keyIdx] ?? "").trim());
  const unique = new Set(keys).size;
  return { rows: data.length, columns, duplicateKeys: keys.length - unique, uniqueness: unique / keys.length };
}
