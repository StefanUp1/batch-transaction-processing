import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { formatCurrency } from "@/lib/format/currency";
import type { BatchSummary } from "@/lib/batch/computeBatchSummary";

interface SummaryStepProps {
  batchTransferName: string;
  approver: string;
  fileName: string;
  summary: BatchSummary;
}

interface SummaryFieldProps {
  label: string;
  value: string;
}

function SummaryField({ label, value }: SummaryFieldProps) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">{value}</Typography>
    </Box>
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
        Review the batch before submitting. Submitting adds these transfers to
        your home table with status &ldquo;pending&rdquo;.
      </Typography>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2}>
          <SummaryField label="Batch transfer name" value={batchTransferName} />
          <SummaryField label="Approver" value={approver} />
          <SummaryField label="File" value={fileName} />
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={3}
          divider={
            <Box
              sx={{
                borderLeft: { sm: 1 },
                borderTop: { xs: 1, sm: 0 },
                borderColor: "divider",
              }}
            />
          }
        >
          <SummaryField
            label="Records"
            value={summary.count.toLocaleString()}
          />
          <SummaryField label="Total" value={formatCurrency(summary.total)} />
          <SummaryField
            label="Average"
            value={formatCurrency(summary.average)}
          />
        </Stack>
      </Paper>
    </Stack>
  );
}
