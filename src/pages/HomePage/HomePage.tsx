import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { mockSeedTransactions } from "@/data/mockSeedTransactions";
import { TransactionTable } from "@/components/transactions/TransactionTable/TransactionTable";
import {
  sortTransactions,
  toggleSortOrder,
} from "@/lib/transactions/sortTransactions";
import type { SortColumn, SortOrder } from "@/types/transaction";

export function HomePage() {
  const [sortBy, setSortBy] = useState<SortColumn>("transactionDate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  const sortedTransactions = useMemo(
    () => sortTransactions(mockSeedTransactions, sortBy, sortOrder),
    [sortBy, sortOrder],
  );

  const handleSort = (column: SortColumn) => {
    setSortOrder((prev) => toggleSortOrder(sortBy, column, prev));
    setSortBy(column);
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography component="h4" variant="h4">
          Batch Transaction Processing
        </Typography>
        <Button variant="contained" onClick={() => {}}>
          Batch Transfer
        </Button>
      </Box>

      <TransactionTable
        transactions={sortedTransactions}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
      />
    </Box>
  );
}
