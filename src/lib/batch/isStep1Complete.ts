import type { BatchWizardState } from "@/types/batchWizard";

export function isStep1Complete({
  batchTransferName,
  approver,
  file,
}: Pick<BatchWizardState, "batchTransferName" | "approver" | "file">): boolean {
  return (
    batchTransferName.trim().length > 0 &&
    approver.trim().length > 0 &&
    file !== null
  );
}
