import { describe, expect, it } from "vitest";

import type { ValidatedRow } from "@/types/batchDomain";

import { computeBatchSummary } from "../computeBatchSummary";

function row(amount: string, isValid = true): ValidatedRow {
  return {
    rowIndex: 1,
    raw: {
      "Transaction Date": "2025-02-20",
      "Account Number": "000-123456789-01",
      "Account Holder Name": "Test",
      Amount: amount,
    },
    errors: isValid ? {} : { amount: "error" },
    isValid,
  };
}

describe("computeBatchSummary", () => {
  it("sums valid rows only and computes average", () => {
    const summary = computeBatchSummary([
      row("100"),
      row("200"),
      row("bad", false),
    ]);
    expect(summary).toEqual({ count: 2, total: 300, average: 150 });
  });
});
