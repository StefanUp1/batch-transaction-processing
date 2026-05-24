import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import {
  CSV_HEADERS,
  type CsvHeader,
  type FieldErrors,
  REQUIRED_CSV_HEADERS,
  type RowField,
  type ValidatedRow,
} from "@/types/batchDomain";

interface ReviewRecordsStepProps {
  batchTransferName: string;
  fileName: string;
  validatedRows: ValidatedRow[];
  parseError: string | null;
}

const HEADER_TO_FIELD: Record<CsvHeader, RowField> = {
  [CSV_HEADERS.transactionDate]: "transactionDate",
  [CSV_HEADERS.accountNumber]: "accountNumber",
  [CSV_HEADERS.accountHolderName]: "accountHolderName",
  [CSV_HEADERS.amount]: "amount",
};

function errorCellSx(hasError: boolean) {
  return hasError
    ? {
        bgcolor: "error.light",
        color: "error.contrastText",
      }
    : undefined;
}

interface RecordCellProps {
  value: string;
  error: string | undefined;
}

function RecordCell({ value, error }: RecordCellProps) {
  const hasError = Boolean(error);
  if (!hasError) {
    return <TableCell>{value}</TableCell>;
  }
  return (
    <TableCell sx={errorCellSx(true)} aria-invalid>
      <Tooltip title={error ?? ""} arrow>
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.75,
            cursor: "help",
          }}
        >
          <Box
            component="span"
            aria-label={error}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 16,
              height: 16,
              borderRadius: "50%",
              fontSize: 11,
              fontWeight: 700,
              lineHeight: 1,
              bgcolor: "error.contrastText",
              color: "error.main",
              flexShrink: 0,
            }}
          >
            !
          </Box>
          <Box component="span">{value}</Box>
        </Box>
      </Tooltip>
    </TableCell>
  );
}

export function ReviewRecordsStep({
  batchTransferName,
  fileName,
  validatedRows,
  parseError,
}: ReviewRecordsStepProps) {
  if (parseError) {
    return <Alert severity="error">{parseError}</Alert>;
  }

  const totalRows = validatedRows.length;
  const validRows = validatedRows.filter((row) => row.isValid).length;
  const allValid = totalRows > 0 && validRows === totalRows;

  return (
    <>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Batch &quot;{batchTransferName}&quot; · {fileName} · {totalRows}{" "}
        {totalRows === 1 ? "record" : "records"}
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
            {validatedRows.map((row) => {
              const errors: FieldErrors = row.errors;
              return (
                <TableRow
                  key={row.rowIndex}
                  sx={{ opacity: row.isValid ? 1 : 0.97 }}
                >
                  <TableCell>{row.rowIndex}</TableCell>
                  {REQUIRED_CSV_HEADERS.map((header) => {
                    const field = HEADER_TO_FIELD[header];
                    return (
                      <RecordCell
                        key={header}
                        value={row.raw[header]}
                        error={errors[field]}
                      />
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography
        variant="body2"
        color={allValid ? "success.main" : "error.main"}
        sx={{ mt: 2 }}
        role="status"
      >
        {validRows} of {totalRows} {totalRows === 1 ? "row" : "rows"} valid
      </Typography>
    </>
  );
}
