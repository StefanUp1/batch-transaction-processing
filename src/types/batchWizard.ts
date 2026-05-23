export type WizardStep = 1 | 2 | 3;

export interface BatchWizardState {
  step: WizardStep;
  batchTransferName: string;
  approver: string;
  file: File | null;
  fileName: string;
}

export type WizardAction =
  | { type: "SET_STEP"; step: WizardStep }
  | { type: "SET_BATCH_NAME"; value: string }
  | { type: "SET_APPROVER"; value: string }
  | { type: "SET_FILE"; file: File | null; fileName: string }
  | { type: "RESET" };
