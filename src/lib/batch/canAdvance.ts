import type { BatchWizardState } from "@/types/batchWizard";
import { isStep1Complete } from "./isStep1Complete";

/**
 * Single source of truth for "can the wizard move from step N to step N+1?".
 *
 * Step 3 returns false because that step is gated by Submit, not Next. New
 * gates (e.g. "all rows valid" in Phase 7) should be added here, not inline
 * in the modal.
 */
export function canAdvance(state: BatchWizardState): boolean {
  switch (state.step) {
    case 1:
      return isStep1Complete(state);
    case 2:
      return (
        state.parseError === null &&
        state.parsedRows.length > 0 &&
        state.validatedRows.length === state.parsedRows.length &&
        state.validatedRows.every((row) => row.isValid)
      );
    case 3:
      return false;
  }
}
