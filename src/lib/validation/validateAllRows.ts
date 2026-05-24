import {
  CSV_HEADERS,
  type ParsedCsvRow,
  type ValidatedRow,
} from "@/types/batchDomain";

import { validateTransactionRow } from "./transaction";

export function validateAllRows(rows: ParsedCsvRow[]): ValidatedRow[] {
  return rows.map((row) => {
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
      isValid: Object.keys(errors).length === 0,
    };
  });
}
