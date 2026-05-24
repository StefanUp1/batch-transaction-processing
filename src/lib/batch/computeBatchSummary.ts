import type { ValidatedRow } from "@/types/batchDomain";

export interface BatchSummary {
  count: number;
  total: number;
  average: number;
}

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

  return { count, total, average: total / count };
}
