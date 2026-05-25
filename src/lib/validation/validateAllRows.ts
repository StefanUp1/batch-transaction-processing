import {
  CSV_HEADERS,
  type ParsedCsvRow,
  type ValidatedRow,
} from "@/types/batchDomain";

import { validateTransactionRow } from "./transaction";

export function validateAllRows(rows: ParsedCsvRow[]): ValidatedRow[] {
  return rows.map((row) => {
    // Convert canonical CSV headers into the field names expected by the row validator.
    const errors = validateTransactionRow({
      transactionDate: row.raw[CSV_HEADERS.transactionDate] ?? "",
      accountNumber: row.raw[CSV_HEADERS.accountNumber] ?? "",
      accountHolderName: row.raw[CSV_HEADERS.accountHolderName] ?? "",
      amount: row.raw[CSV_HEADERS.amount] ?? "",
    });
    return {
      rowIndex: row.rowIndex,
      raw: row.raw,
      errors,
      // Store the flag once so the UI and summary logic do not need to re-check the error object.
      isValid: Object.keys(errors).length === 0,
    };
  });
}
