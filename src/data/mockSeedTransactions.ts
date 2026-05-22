import type { Transaction } from "@/types/transaction";

export const mockSeedTransactions: Transaction[] = [
  {
    id: "seed-1",
    transactionDate: "2025-02-20",
    accountNumber: "000-123456789-01",
    accountHolderName: "John Doe",
    amount: 100,
    status: "pending",
  },
  {
    id: "seed-2",
    transactionDate: "2025-01-15",
    accountNumber: "000-987654321-02",
    accountHolderName: "Jane Smith",
    amount: 250.5,
    status: "settled",
  },
  {
    id: "seed-3",
    transactionDate: "2025-01-10",
    accountNumber: "000-111222333-03",
    accountHolderName: "Alex Johnson",
    amount: 50,
    status: "failed",
    errorMessage: "Insufficient funds",
  },
  {
    id: "seed-4",
    transactionDate: "2025-02-18",
    accountNumber: "000-444555666-04",
    accountHolderName: "Emily Davis",
    amount: 1200,
    status: "pending",
  },
];
