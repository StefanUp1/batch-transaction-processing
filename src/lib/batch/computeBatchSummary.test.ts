import { describe, expect, it } from "vitest";
import type { ValidatedRow } from "@/types/batchDomain";
import { computeBatchSummary } from "./computeBatchSummary";

function row(amount: string, isValid = true): ValidatedRow {
  return {
    rowIndex: 1,
    raw: {
      "Transaction Date": "2025-02-20",
      "Account Number": "000-123456789-01",
      "Account Holder Name": "Test User",
      Amount: amount,
    },
    errors: isValid ? {} : { amount: "Must be a positive number" },
    isValid,
  };
}

describe("computeBatchSummary", () => {
  it("returns zeros for an empty list", () => {
    expect(computeBatchSummary([])).toEqual({
      count: 0,
      total: 0,
      average: 0,
    });
  });

  it("computes count, total, average for a single valid row", () => {
    expect(computeBatchSummary([row("100.00")])).toEqual({
      count: 1,
      total: 100,
      average: 100,
    });
  });

  it("sums multiple amounts and averages them", () => {
    const summary = computeBatchSummary([
      row("100.00"),
      row("250.50"),
      row("49.50"),
    ]);
    expect(summary.count).toBe(3);
    expect(summary.total).toBeCloseTo(400, 5);
    expect(summary.average).toBeCloseTo(133.3333, 3);
  });

  it("ignores invalid rows when computing totals", () => {
    const summary = computeBatchSummary([
      row("100.00"),
      row("not-a-number", false),
      row("200.00"),
    ]);
    expect(summary.count).toBe(2);
    expect(summary.total).toBe(300);
    expect(summary.average).toBe(150);
  });
});
