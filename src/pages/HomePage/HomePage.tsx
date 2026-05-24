import { lazy, Suspense, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

const BatchTransferModal = lazy(
  () =>
    import("@/components/batch-transfer/BatchTransferModal/BatchTransferModal"),
);
import { VirtualizedTransactionTable } from "@/components/transactions/VirtualizedTransactionTable/VirtualizedTransactionTable";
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
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        p: 3,
      }}
    >
      <Box sx={{ maxWidth: 1200, mx: "auto" }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Typography component="h4" variant="h4">
            Batch Transaction Processing
          </Typography>
          <Button variant="contained" onClick={() => setBatchModalOpen(true)}>
            Batch Transfer
          </Button>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {transactions.length.toLocaleString()}{" "}
          {transactions.length === 1 ? "transaction" : "transactions"}
        </Typography>

        {batchModalOpen && (
          <Suspense fallback={null}>
            <BatchTransferModal open onClose={() => setBatchModalOpen(false)} />
          </Suspense>
        )}

        {transactions.length === 0 ? (
          <Paper
            variant="outlined"
            sx={{ p: 6, textAlign: "center" }}
            role="status"
          >
            <Typography variant="h6" gutterBottom>
              No transactions yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Click <strong>Batch Transfer</strong> to upload a CSV.
            </Typography>
          </Paper>
        ) : (
          <VirtualizedTransactionTable
            transactions={sortedTransactions}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
          />
        )}
      </Box>
    </Box>
  );
}
