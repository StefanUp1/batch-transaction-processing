import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import type { BatchSummary } from "@/lib/batch/computeBatchSummary";
import { formatCurrency } from "@/lib/format/currency";

interface SummaryStepProps {
  batchTransferName: string;
  approver: string;
  fileName: string;
  summary: BatchSummary;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <Stack spacing={0.5}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">{value}</Typography>
    </Stack>
  );
}

export function SummaryStep({
  batchTransferName,
  approver,
  fileName,
  summary,
}: SummaryStepProps) {
  return (
    <Stack spacing={3} aria-label="Batch summary">
      <Typography variant="body2" color="text.secondary">
        Review the details below, then click Submit to add these transfers to
        the home table.
      </Typography>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Field label="Batch name" value={batchTransferName} />
          <Field label="Approver" value={approver} />
          <Field label="File" value={fileName} />
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack
          direction="row"
          spacing={3}
          divider={<Divider orientation="vertical" flexItem />}
        >
          <Field label="Records" value={summary.count.toString()} />
          <Field label="Total" value={formatCurrency(summary.total)} />
          <Field label="Average" value={formatCurrency(summary.average)} />
        </Stack>
      </Paper>
    </Stack>
  );
}
