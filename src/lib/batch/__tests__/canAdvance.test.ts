import { describe, expect, it } from "vitest";

import type { BatchWizardState } from "@/types/batchWizard";

import { canAdvance } from "../canAdvance";

const file = new File(["a"], "batch.csv", { type: "text/csv" });

const base: BatchWizardState = {
  step: 1,
  batchTransferName: "Payroll",
  approver: "Alice Chen",
  file,
  fileName: "batch.csv",
  parseError: null,
  validatedRows: [],
  hasParsedCurrentFile: false,
};

const validRow = {
  rowIndex: 1,
  raw: {
    "Transaction Date": "2025-02-20",
    "Account Number": "000-123456789-01",
    "Account Holder Name": "John Doe",
    Amount: "100",
  },
  errors: {},
  isValid: true,
} as const;

describe("canAdvance", () => {
  it("step 1 requires name, approver, and file", () => {
    expect(canAdvance(base)).toBe(true);
    expect(canAdvance({ ...base, file: null })).toBe(false);
  });

  it("step 2 requires a successful parse and all rows valid", () => {
    const step2 = { ...base, step: 2 as const };
    expect(canAdvance({ ...step2, validatedRows: [validRow] })).toBe(true);
    expect(
      canAdvance({
        ...step2,
        validatedRows: [
          { ...validRow, isValid: false, errors: { amount: "x" } },
        ],
      }),
    ).toBe(false);
    expect(canAdvance({ ...step2, parseError: "bad file" })).toBe(false);
  });
});
