import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef } from "react";

import { StatusChip } from "@/components/transactions/StatusChip/StatusChip";
import { formatCurrency } from "@/lib/format/currency";
import type { SortColumn, SortOrder, Transaction } from "@/types/transaction";

const COLUMNS: { id: SortColumn; label: string }[] = [
  { id: "transactionDate", label: "Transaction Date" },
  { id: "accountNumber", label: "Account Number" },
  { id: "accountHolderName", label: "Account Holder Name" },
  { id: "amount", label: "Amount" },
  { id: "status", label: "Status" },
];

const ROW_HEIGHT = 53; // matches MUI Table size="medium"
const SCROLL_HEIGHT = 600;

interface VirtualizedTransactionTableProps {
  transactions: Transaction[];
  sortBy: SortColumn;
  sortOrder: SortOrder;
  onSort: (column: SortColumn) => void;
}

export function VirtualizedTransactionTable({
  transactions,
  sortBy,
  sortOrder,
  onSort,
}: VirtualizedTransactionTableProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: transactions.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();
  const paddingTop = virtualItems[0]?.start ?? 0;
  const paddingBottom =
    virtualItems.length > 0
      ? totalSize - (virtualItems[virtualItems.length - 1]?.end ?? 0)
      : 0;

  return (
    <TableContainer
      ref={parentRef}
      component={Paper}
      variant="outlined"
      sx={{ maxHeight: SCROLL_HEIGHT, overflow: "auto" }}
    >
      <Table
        size="medium"
        stickyHeader
        aria-label="Transactions"
        aria-rowcount={transactions.length + 1}
      >
        <TableHead>
          <TableRow>
            {COLUMNS.map((column) => (
              <TableCell
                key={column.id}
                sortDirection={sortBy === column.id ? sortOrder : false}
                sx={{ bgcolor: "background.paper" }}
              >
                <TableSortLabel
                  active={sortBy === column.id}
                  direction={sortBy === column.id ? sortOrder : "asc"}
                  onClick={() => onSort(column.id)}
                >
                  {column.label}
                </TableSortLabel>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {paddingTop > 0 && (
            <TableRow style={{ height: paddingTop }} aria-hidden>
              <TableCell colSpan={COLUMNS.length} sx={{ p: 0, border: 0 }} />
            </TableRow>
          )}
          {virtualItems.map((virtualRow) => {
            const row = transactions[virtualRow.index];
            return (
              <TableRow
                key={row.id}
                hover
                style={{ height: ROW_HEIGHT }}
                aria-rowindex={virtualRow.index + 2}
              >
                <TableCell>{row.transactionDate}</TableCell>
                <TableCell>{row.accountNumber}</TableCell>
                <TableCell>{row.accountHolderName}</TableCell>
                <TableCell>{formatCurrency(row.amount)}</TableCell>
                <TableCell>
                  <StatusChip
                    status={row.status}
                    errorMessage={row.errorMessage}
                  />
                </TableCell>
              </TableRow>
            );
          })}
          {paddingBottom > 0 && (
            <TableRow style={{ height: paddingBottom }} aria-hidden>
              <TableCell colSpan={COLUMNS.length} sx={{ p: 0, border: 0 }} />
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
