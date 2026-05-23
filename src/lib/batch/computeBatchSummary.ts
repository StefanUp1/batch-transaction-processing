import type { ValidatedRow } from "@/types/batchDomain";

export interface BatchSummary {
  count: number;
  total: number;
  average: number;
}

/**
 * Aggregates count / total / average for the rows that will become transactions
 * on Submit. Only valid rows are included; invalid rows must already have been
 * blocked by the Step 2 -> 3 gate. Caller is expected to pass `validatedRows`
 * (typically every row is valid by this point).
 *
 * Empty input returns zeros so the UI never shows `NaN`.
 */
export function computeBatchSummary(rows: ValidatedRow[]): BatchSummary {
  const validRows = rows.filter((row) => row.isValid);
  const count = validRows.length;

  if (count === 0) {
    return { count: 0, total: 0, average: 0 };
  }

  const total = validRows.reduce(
    (sum, row) => sum + parseFloat(row.raw["Amount"]),
    0,
  );

  return {
    count,
    total,
    average: total / count,
  };
}
