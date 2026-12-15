import { describe, expect, test } from "vitest";
import { compactNumber, int, mxn, pct, usd } from "./format";

describe("format", () => {
  test("compactNumber scales and keeps the sign", () => {
    expect(compactNumber(10_400_000_000)).toBe("10.4 mil M");
    expect(compactNumber(2_000_000)).toBe("2 M");
    expect(compactNumber(-25_000_000)).toBe("−25 M");
    expect(compactNumber(138_600)).toBe("138.6 k");
    expect(compactNumber(512)).toBe("512");
  });

  test("int groups thousands", () => {
    expect(int(1_234_567.4)).toBe("1,234,567");
    expect(int(-1_000)).toBe("−1,000");
  });

  test("currency and percent helpers", () => {
    expect(usd(1_500_000)).toBe("USD 1.5 M");
    expect(usd(1_500_000, false)).toBe("USD 1,500,000");
    expect(mxn(18_500_000)).toBe("MXN 18.5 M");
    expect(pct(0.2345)).toBe("23.4%");
  });

  test("non-finite values render a dash", () => {
    expect(usd(Number.NaN)).toBe("—");
    expect(int(Number.POSITIVE_INFINITY)).toBe("—");
  });
});
