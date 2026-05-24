import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import { seedTransactions as seedData } from "@/data/seedTransactions";
import { toggleSortOrder } from "@/lib/transactions/sortTransactions";
import type { SortColumn, SortOrder, Transaction } from "@/types/transaction";

interface TransactionContextValue {
  transactions: Transaction[];
  sortBy: SortColumn;
  sortOrder: SortOrder;
  addTransactions: (transactions: Transaction[]) => void;
  setSort: (column: SortColumn) => void;
}

const TransactionContext = createContext<TransactionContextValue | null>(null);

interface TransactionProviderProps {
  children: ReactNode;
  initialTransactions?: Transaction[];
}

export function TransactionProvider({
  children,
  initialTransactions = seedData,
}: TransactionProviderProps) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [sortState, setSortState] = useState({
    sortBy: "transactionDate" as SortColumn,
    sortOrder: "desc" as SortOrder,
  });

  const addTransactions = useCallback((newTransactions: Transaction[]) => {
    setTransactions((current) => [...current, ...newTransactions]);
  }, []);

  const setSort = useCallback((column: SortColumn) => {
    setSortState((current) => ({
      sortBy: column,
      sortOrder: toggleSortOrder(current.sortBy, column, current.sortOrder),
    }));
  }, []);

  const value = useMemo(
    () => ({
      transactions,
      sortBy: sortState.sortBy,
      sortOrder: sortState.sortOrder,
      addTransactions,
      setSort,
    }),
    [transactions, sortState, addTransactions, setSort],
  );

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error("useTransactions must be used within TransactionProvider");
  }
  return context;
}

export type { TransactionContextValue as TransactionStore };
