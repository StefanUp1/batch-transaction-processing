import { CSV_HEADERS, type ValidatedRow } from "@/types/batchDomain";
import type { Transaction } from "@/types/transaction";

interface MapOptions {
  /** Optional id factory; defaults to crypto.randomUUID for prod, override in tests. */
  generateId?: () => string;
}

/**
 * Converts every valid row from Step 2 into a `pending` Transaction ready for
 * the Zustand home store. Invalid rows are skipped (the Step 2 -> 3 gate
 * should already have prevented them from reaching here).
 */
export function mapValidatedRowsToTransactions(
  rows: ValidatedRow[],
  { generateId = () => crypto.randomUUID() }: MapOptions = {},
): Transaction[] {
  return rows
    .filter((row) => row.isValid)
    .map((row) => ({
      id: generateId(),
      transactionDate: row.raw[CSV_HEADERS.transactionDate],
      accountNumber: row.raw[CSV_HEADERS.accountNumber],
      accountHolderName: row.raw[CSV_HEADERS.accountHolderName].trim(),
      amount: parseFloat(row.raw[CSV_HEADERS.amount]),
      status: "pending",
    }));
}
