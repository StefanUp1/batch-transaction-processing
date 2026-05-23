import { describe, expect, it } from "vitest";
import {
  batchWizardReducer,
  initialBatchWizardState,
} from "./useBatchWizardReducer";

describe("batchWizardReducer", () => {
  it("starts on step 1 with empty form fields", () => {
    expect(initialBatchWizardState).toEqual({
      step: 1,
      batchTransferName: "",
      approver: "",
      file: null,
      fileName: "",
      parsedRows: [],
      parseError: null,
      validatedRows: [],
    });
  });

  it("PARSE_COMPLETED stores rows + validated rows, clears errors, and advances to step 2", () => {
    const parsedRow = {
      rowIndex: 1,
      raw: {
        "Transaction Date": "2025-02-20",
        "Account Number": "000-123456789-01",
        "Account Holder Name": "John Doe",
        Amount: "100",
      },
    } as const;
    const state = batchWizardReducer(initialBatchWizardState, {
      type: "PARSE_COMPLETED",
      parsedRows: [parsedRow],
      parseError: null,
      validatedRows: [{ ...parsedRow, errors: {}, isValid: true }],
    });
    expect(state.step).toBe(2);
    expect(state.parsedRows).toHaveLength(1);
    expect(state.parseError).toBeNull();
    expect(state.validatedRows).toHaveLength(1);
    expect(state.validatedRows[0].isValid).toBe(true);
  });

  it("PARSE_COMPLETED with a file error still advances to step 2 so the error is visible", () => {
    const state = batchWizardReducer(initialBatchWizardState, {
      type: "PARSE_COMPLETED",
      parsedRows: [],
      parseError: "Missing required columns: Amount",
      validatedRows: [],
    });
    expect(state.step).toBe(2);
    expect(state.parsedRows).toEqual([]);
    expect(state.parseError).toBe("Missing required columns: Amount");
    expect(state.validatedRows).toEqual([]);
  });

  it("SET_FILE clears previous parse results", () => {
    const parsedRow = {
      rowIndex: 1,
      raw: {
        "Transaction Date": "2025-02-20",
        "Account Number": "000-123456789-01",
        "Account Holder Name": "John",
        Amount: "1",
      },
    } as const;
    let state = batchWizardReducer(initialBatchWizardState, {
      type: "PARSE_COMPLETED",
      parsedRows: [parsedRow],
      parseError: null,
      validatedRows: [{ ...parsedRow, errors: {}, isValid: true }],
    });
    const file = new File(["a"], "new.csv", { type: "text/csv" });
    state = batchWizardReducer(state, {
      type: "SET_FILE",
      file,
      fileName: "new.csv",
    });
    expect(state.parsedRows).toEqual([]);
    expect(state.parseError).toBeNull();
    expect(state.validatedRows).toEqual([]);
  });

  it("SET_STEP advances and goes back without clearing fields", () => {
    let state = batchWizardReducer(initialBatchWizardState, {
      type: "SET_BATCH_NAME",
      value: "Q1 Payroll",
    });
    state = batchWizardReducer(state, { type: "SET_STEP", step: 2 });
    expect(state.step).toBe(2);
    expect(state.batchTransferName).toBe("Q1 Payroll");

    state = batchWizardReducer(state, { type: "SET_STEP", step: 3 });
    expect(state.step).toBe(3);

    state = batchWizardReducer(state, { type: "SET_STEP", step: 2 });
    expect(state.step).toBe(2);
    expect(state.batchTransferName).toBe("Q1 Payroll");
  });

  it("SET_FILE stores file metadata", () => {
    const file = new File(["a"], "batch.csv", { type: "text/csv" });
    const state = batchWizardReducer(initialBatchWizardState, {
      type: "SET_FILE",
      file,
      fileName: "batch.csv",
    });
    expect(state.file).toBe(file);
    expect(state.fileName).toBe("batch.csv");
  });

  it("RESET returns to initial state", () => {
    let state = batchWizardReducer(initialBatchWizardState, {
      type: "SET_BATCH_NAME",
      value: "Payroll",
    });
    state = batchWizardReducer(state, { type: "SET_STEP", step: 3 });
    state = batchWizardReducer(state, { type: "RESET" });
    expect(state).toEqual(initialBatchWizardState);
  });
});
