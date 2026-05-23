export const CSV_HEADERS = {
  transactionDate: "Transaction Date",
  accountNumber: "Account Number",
  accountHolderName: "Account Holder Name",
  amount: "Amount",
} as const;

export type CsvHeader = (typeof CSV_HEADERS)[keyof typeof CSV_HEADERS];

export const REQUIRED_CSV_HEADERS: readonly CsvHeader[] = [
  CSV_HEADERS.transactionDate,
  CSV_HEADERS.accountNumber,
  CSV_HEADERS.accountHolderName,
  CSV_HEADERS.amount,
];

export interface ParsedCsvRow {
  rowIndex: number;
  raw: Record<CsvHeader, string>;
}

export interface ParseBatchCsvResult {
  rows: ParsedCsvRow[];
  fileError?: string;
}

export type RowField =
  | "transactionDate"
  | "accountNumber"
  | "accountHolderName"
  | "amount";

export type FieldErrors = Partial<Record<RowField, string>>;

export interface ValidatedRow {
  rowIndex: number;
  raw: Record<CsvHeader, string>;
  errors: FieldErrors;
  isValid: boolean;
}
