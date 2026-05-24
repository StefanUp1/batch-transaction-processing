import type { BatchWizardState } from "@/types/batchWizard";

function isStep1Complete(state: BatchWizardState): boolean {
  return (
    state.batchTransferName.trim().length > 0 &&
    state.approver.trim().length > 0 &&
    state.file !== null
  );
}

export function canAdvance(state: BatchWizardState): boolean {
  switch (state.step) {
    case 1:
      return isStep1Complete(state);
    case 2:
      return (
        state.parseError === null &&
        state.validatedRows.length > 0 &&
        state.validatedRows.every((row) => row.isValid)
      );
    case 3:
      return false;
  }
}
