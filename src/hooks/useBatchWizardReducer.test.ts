import { describe, expect, it } from "vitest";

import {
  batchWizardReducer,
  initialBatchWizardState,
} from "./useBatchWizardReducer";

const validatedRow = {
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

describe("batchWizardReducer", () => {
  it("PARSE_COMPLETED advances to step 2 with validated rows", () => {
    const state = batchWizardReducer(initialBatchWizardState, {
      type: "PARSE_COMPLETED",
      parseError: null,
      validatedRows: [validatedRow],
    });
    expect(state.step).toBe(2);
    expect(state.validatedRows).toHaveLength(1);
    expect(state.parseError).toBeNull();
    expect(state.hasParsedCurrentFile).toBe(true);
  });

  it("PARSE_COMPLETED with a file error still advances to step 2", () => {
    const state = batchWizardReducer(initialBatchWizardState, {
      type: "PARSE_COMPLETED",
      parseError: "Missing required columns: Amount",
      validatedRows: [],
    });
    expect(state.step).toBe(2);
    expect(state.parseError).toBe("Missing required columns: Amount");
  });

  it("SET_FILE clears previous parse results", () => {
    let state = batchWizardReducer(initialBatchWizardState, {
      type: "PARSE_COMPLETED",
      parseError: null,
      validatedRows: [validatedRow],
    });
    const file = new File(["a"], "new.csv", { type: "text/csv" });
    state = batchWizardReducer(state, {
      type: "SET_FILE",
      file,
      fileName: "new.csv",
    });
    expect(state.validatedRows).toEqual([]);
    expect(state.parseError).toBeNull();
    expect(state.hasParsedCurrentFile).toBe(false);
  });

  it("SET_STEP changes step without clearing form fields", () => {
    let state = batchWizardReducer(initialBatchWizardState, {
      type: "SET_BATCH_NAME",
      value: "Q1 Payroll",
    });
    state = batchWizardReducer(state, { type: "SET_STEP", step: 2 });
    expect(state.step).toBe(2);
    expect(state.batchTransferName).toBe("Q1 Payroll");
  });

  it("RESET returns to initial state", () => {
    let state = batchWizardReducer(initialBatchWizardState, {
      type: "SET_BATCH_NAME",
      value: "Payroll",
    });
    state = batchWizardReducer(state, { type: "RESET" });
    expect(state).toEqual(initialBatchWizardState);
  });
});
