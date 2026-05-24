import { useReducer } from "react";

import type { BatchWizardState, WizardAction } from "@/types/batchWizard";

export const initialBatchWizardState: BatchWizardState = {
  step: 1,
  batchTransferName: "",
  approver: "",
  file: null,
  fileName: "",
  parseError: null,
  validatedRows: [],
  hasParsedCurrentFile: false,
};

export function batchWizardReducer(
  state: BatchWizardState,
  action: WizardAction,
): BatchWizardState {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, step: action.step };
    case "SET_BATCH_NAME":
      return { ...state, batchTransferName: action.value };
    case "SET_APPROVER":
      return { ...state, approver: action.value };
    case "SET_FILE":
      return {
        ...state,
        file: action.file,
        fileName: action.fileName,
        parseError: null,
        validatedRows: [],
        hasParsedCurrentFile: false,
      };
    case "PARSE_COMPLETED":
      return {
        ...state,
        step: 2,
        parseError: action.parseError,
        validatedRows: action.validatedRows,
        hasParsedCurrentFile: true,
      };
    case "RESET":
      return initialBatchWizardState;
    default:
      return state;
  }
}

export function useBatchWizardReducer() {
  const [state, dispatch] = useReducer(
    batchWizardReducer,
    initialBatchWizardState,
  );
  return { state, dispatch };
}
