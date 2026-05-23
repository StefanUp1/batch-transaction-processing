import Typography from "@mui/material/Typography";

interface ReviewRecordsStepPlaceholderProps {
  batchTransferName: string;
  fileName: string;
}

export function ReviewRecordsStepPlaceholder({
  batchTransferName,
  fileName,
}: ReviewRecordsStepPlaceholderProps) {
  return (
    <Typography color="text.secondary">
      Upload complete for &quot;{batchTransferName}&quot; ({fileName}). Record
      review and validation will be implemented in a later phase.
    </Typography>
  );
}
