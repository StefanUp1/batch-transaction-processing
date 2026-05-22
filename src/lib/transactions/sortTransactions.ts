import type {
  SortColumn,
  SortOrder,
  Transaction,
} from "@/types/transaction";

const STATUS_ORDER = { failed: 0, pending: 1, settled: 2 } as const;

function compareValues(
  a: Transaction,
  b: Transaction,
  column: SortColumn,
): number {
  switch (column) {
    case "transactionDate":
      return a.transactionDate.localeCompare(b.transactionDate);
    case "accountNumber":
      return a.accountNumber.localeCompare(b.accountNumber);
    case "accountHolderName":
      return a.accountHolderName.localeCompare(b.accountHolderName);
    case "amount":
      return a.amount - b.amount;
    case "status":
      return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    default:
      return 0;
  }
}

export function sortTransactions(
  transactions: Transaction[],
  sortBy: SortColumn,
  sortOrder: SortOrder,
): Transaction[] {
  const direction = sortOrder === "asc" ? 1 : -1;
  return [...transactions].sort(
    (a, b) => direction * compareValues(a, b, sortBy),
  );
}

export function toggleSortOrder(
  currentColumn: SortColumn,
  clickedColumn: SortColumn,
  currentOrder: SortOrder,
): SortOrder {
  if (currentColumn === clickedColumn) {
    return currentOrder === "asc" ? "desc" : "asc";
  }
  return "asc";
}
