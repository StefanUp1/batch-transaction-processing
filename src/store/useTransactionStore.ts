import { create } from "zustand";
import { seedTransactions as seedData } from "@/data/seedTransactions";
import { toggleSortOrder } from "@/lib/transactions/sortTransactions";
import type { SortColumn, SortOrder, Transaction } from "@/types/transaction";

interface TransactionStoreState {
  transactions: Transaction[];
  sortBy: SortColumn;
  sortOrder: SortOrder;
}

interface TransactionStoreActions {
  addTransactions: (transactions: Transaction[]) => void;
  setSort: (column: SortColumn) => void;
}

export type TransactionStore = TransactionStoreState & TransactionStoreActions;

const initialState: TransactionStoreState = {
  transactions: seedData,
  sortBy: "transactionDate",
  sortOrder: "desc",
};

export const useTransactionStore = create<TransactionStore>((set, get) => ({
  ...initialState,
  addTransactions: (transactions) =>
    set((state) => ({
      transactions: [...state.transactions, ...transactions],
    })),
  setSort: (column) => {
    const { sortBy, sortOrder } = get();
    set({
      sortBy: column,
      sortOrder: toggleSortOrder(sortBy, column, sortOrder),
    });
  },
}));

// Needed for testing
export function resetTransactionStore() {
  useTransactionStore.setState(initialState);
}
