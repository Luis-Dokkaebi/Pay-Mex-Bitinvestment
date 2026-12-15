import { describe, expect, test } from "vitest";
import { profileCsv } from "./data-quality";

describe("data quality profiler", () => {
  const csv = "id,email,fecha,pais\n1,a@b.com,2026-01-01,MX\n1,bad,2026-13-01,\n2, x@y.io ,2026-02-01,US";

  test("computes completeness, validity, uniqueness and trim issues", () => {
    const p = profileCsv(csv, "id");
    expect(p.rows).toBe(3);
    expect(p.duplicateKeys).toBe(1);
    const email = p.columns.find((c) => c.name === "email")!;
    expect(email.invalid).toBe(1);
    expect(email.needsTrim).toBe(1);
    expect(p.columns.find((c) => c.name === "fecha")!.invalid).toBe(1);
    expect(p.columns.find((c) => c.name === "pais")!.completeness).toBeCloseTo(2 / 3);
  });

  test("reports errors for missing key or empty input", () => {
    expect(profileCsv("id", "id").error).toBeDefined();
    expect(profileCsv(csv, "nope").error).toMatch(/no existe/);
  });
});
