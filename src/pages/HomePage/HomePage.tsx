import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { BatchTransferModal } from "@/components/batch-transfer/BatchTransferModal/BatchTransferModal";
import { TransactionTable } from "@/components/transactions/TransactionTable/TransactionTable";
import { sortTransactions } from "@/lib/transactions/sortTransactions";
import { useTransactionStore } from "@/store/useTransactionStore";
import type { SortColumn } from "@/types/transaction";

export function HomePage() {
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const transactions = useTransactionStore((s) => s.transactions);
  const sortBy = useTransactionStore((s) => s.sortBy);
  const sortOrder = useTransactionStore((s) => s.sortOrder);
  const setSort = useTransactionStore((s) => s.setSort);

  const sortedTransactions = useMemo(
    () => sortTransactions(transactions, sortBy, sortOrder),
    [transactions, sortBy, sortOrder],
  );

  const handleSort = (column: SortColumn) => {
    setSort(column);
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
        <Button variant="contained" onClick={() => setBatchModalOpen(true)}>
          Batch Transfer
        </Button>
      </Box>

      <BatchTransferModal
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
      />

      <TransactionTable
        transactions={sortedTransactions}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
      />
    </Box>
  );
}
