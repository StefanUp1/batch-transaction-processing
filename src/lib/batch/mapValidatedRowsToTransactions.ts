import { CSV_HEADERS, type ValidatedRow } from "@/types/batchDomain";
import type { Transaction } from "@/types/transaction";

export function mapValidatedRowsToTransactions(
  rows: ValidatedRow[],
): Transaction[] {
  return rows
    .filter((row) => row.isValid)
    .map((row) => ({
      id: crypto.randomUUID(),
      transactionDate: row.raw[CSV_HEADERS.transactionDate],
      accountNumber: row.raw[CSV_HEADERS.accountNumber],
      accountHolderName: row.raw[CSV_HEADERS.accountHolderName].trim(),
      amount: parseFloat(row.raw[CSV_HEADERS.amount]),
      status: "pending" as const,
    }));
}
