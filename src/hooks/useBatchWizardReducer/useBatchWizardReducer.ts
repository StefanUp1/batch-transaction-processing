import { useReducer } from "react";

export type WizardStep = 1 | 2 | 3;

interface BatchWizardState {
  step: WizardStep;
  batchTransferName: string;
  approver: string;
  file: File | null;
  fileName: string;
}

type WizardAction =
  | { type: "SET_STEP"; step: WizardStep }
  | { type: "SET_BATCH_NAME"; value: string }
  | { type: "SET_APPROVER"; value: string }
  | { type: "SET_FILE"; file: File | null; fileName: string }
  | { type: "RESET" };

export const initialBatchWizardState: BatchWizardState = {
  step: 1,
  batchTransferName: "",
  approver: "",
  file: null,
  fileName: "",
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
      return { ...state, file: action.file, fileName: action.fileName };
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
