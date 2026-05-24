import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";

import type { TransactionStatus } from "@/types/transaction";

const STATUS_CONFIG: Record<
  TransactionStatus,
  { label: string; color: "warning" | "success" | "error" }
> = {
  pending: { label: "Pending", color: "warning" },
  settled: { label: "Settled", color: "success" },
  failed: { label: "Failed", color: "error" },
};

interface StatusChipProps {
  status: TransactionStatus;
  errorMessage?: string;
}

export function StatusChip({ status, errorMessage }: StatusChipProps) {
  const { label, color } = STATUS_CONFIG[status];
  const chip = <Chip label={label} color={color} size="small" />;

  if (status === "failed" && errorMessage) {
    return (
      <Tooltip title={errorMessage} arrow>
        <span>{chip}</span>
      </Tooltip>
    );
  }

  return chip;
}
