export type TransactionStatus = "pending" | "settled" | "failed";

export interface Transaction {
  id: string;
  transactionDate: string;
  accountNumber: string;
  accountHolderName: string;
  amount: number;
  status: TransactionStatus;
  errorMessage?: string;
}

export type SortColumn =
  | "transactionDate"
  | "accountNumber"
  | "accountHolderName"
  | "amount"
  | "status";

export type SortOrder = "asc" | "desc";
