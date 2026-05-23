import { describe, expect, it } from "vitest";
import type { BatchWizardState } from "@/types/batchWizard";
import { canAdvance } from "./canAdvance";

const file = new File(["a"], "batch.csv", { type: "text/csv" });

const baseState: BatchWizardState = {
  step: 1,
  batchTransferName: "Payroll",
  approver: "Alice Chen",
  file,
  fileName: "batch.csv",
  parsedRows: [],
  parseError: null,
  validatedRows: [],
};

describe("canAdvance", () => {
  it("step 1: true when name, approver, and file are set", () => {
    expect(canAdvance(baseState)).toBe(true);
  });

  it("step 1: false when any field is missing", () => {
    expect(canAdvance({ ...baseState, batchTransferName: "  " })).toBe(false);
    expect(canAdvance({ ...baseState, approver: "" })).toBe(false);
    expect(canAdvance({ ...baseState, file: null })).toBe(false);
  });

  it("step 2: true only when parse succeeded and every validated row is valid", () => {
    const onStep2: BatchWizardState = { ...baseState, step: 2 };

    expect(canAdvance(onStep2)).toBe(false);

    const validRow = {
      rowIndex: 1,
      raw: {
        "Transaction Date": "2025-02-20",
        "Account Number": "000-123456789-01",
        "Account Holder Name": "John Doe",
        Amount: "100",
      },
    } as const;

    expect(
      canAdvance({
        ...onStep2,
        parsedRows: [validRow],
        validatedRows: [{ ...validRow, errors: {}, isValid: true }],
      }),
    ).toBe(true);

    expect(
      canAdvance({
        ...onStep2,
        parsedRows: [validRow],
        validatedRows: [
          {
            ...validRow,
            errors: { transactionDate: "Must be a valid date in YYYY-MM-DD format" },
            isValid: false,
          },
        ],
      }),
    ).toBe(false);

    expect(
      canAdvance({
        ...onStep2,
        parsedRows: [validRow],
        validatedRows: [],
        parseError: "Missing required columns",
      }),
    ).toBe(false);
  });

  it("step 3: always false (gated by Submit, not Next)", () => {
    expect(canAdvance({ ...baseState, step: 3 })).toBe(false);
  });
});
