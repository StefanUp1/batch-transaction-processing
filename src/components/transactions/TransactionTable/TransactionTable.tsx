import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import type { SortColumn, SortOrder, Transaction } from "@/types/transaction";
import { formatCurrency } from "@/lib/format/currency";
import { StatusChip } from "@/components/transactions/StatusChip/StatusChip";

const COLUMNS: { id: SortColumn; label: string }[] = [
  { id: "transactionDate", label: "Transaction Date" },
  { id: "accountNumber", label: "Account Number" },
  { id: "accountHolderName", label: "Account Holder Name" },
  { id: "amount", label: "Amount" },
  { id: "status", label: "Status" },
];

interface TransactionTableProps {
  transactions: Transaction[];
  sortBy: SortColumn;
  sortOrder: SortOrder;
  onSort: (column: SortColumn) => void;
}

export function TransactionTable({
  transactions,
  sortBy,
  sortOrder,
  onSort,
}: TransactionTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="medium" aria-label="Transactions">
        <TableHead>
          <TableRow>
            {COLUMNS.map((column) => (
              <TableCell key={column.id} sortDirection={sortBy === column.id ? sortOrder : false}>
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
          {transactions.map((row) => (
            <TableRow key={row.id} hover>
              <TableCell>{row.transactionDate}</TableCell>
              <TableCell>{row.accountNumber}</TableCell>
              <TableCell>{row.accountHolderName}</TableCell>
              <TableCell>{formatCurrency(row.amount)}</TableCell>
              <TableCell>
                <StatusChip status={row.status} errorMessage={row.errorMessage} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
