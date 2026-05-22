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
    });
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
