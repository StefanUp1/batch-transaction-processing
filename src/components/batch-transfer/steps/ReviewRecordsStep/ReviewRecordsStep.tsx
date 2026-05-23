import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { REQUIRED_CSV_HEADERS, type ParsedCsvRow } from "@/types/batchDomain";

interface ReviewRecordsStepProps {
  batchTransferName: string;
  fileName: string;
  parsedRows: ParsedCsvRow[];
  parseError: string | null;
}

export function ReviewRecordsStep({
  batchTransferName,
  fileName,
  parsedRows,
  parseError,
}: ReviewRecordsStepProps) {
  if (parseError) {
    return <Alert severity="error">{parseError}</Alert>;
  }

  return (
    <>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Batch &quot;{batchTransferName}&quot; · {fileName} · {parsedRows.length}{" "}
        {parsedRows.length === 1 ? "record" : "records"}
      </Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small" aria-label="Uploaded records">
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 56 }}>Row</TableCell>
              {REQUIRED_CSV_HEADERS.map((header) => (
                <TableCell key={header}>{header}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {parsedRows.map((row) => (
              <TableRow key={row.rowIndex}>
                <TableCell>{row.rowIndex}</TableCell>
                {REQUIRED_CSV_HEADERS.map((header) => (
                  <TableCell key={header}>{row.raw[header]}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
