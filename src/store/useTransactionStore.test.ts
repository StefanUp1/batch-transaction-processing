import { beforeEach, describe, expect, it } from "vitest";
import { seedTransactions } from "@/data/seedTransactions";
import type { Transaction } from "@/types/transaction";
import {
  resetTransactionStore,
  useTransactionStore,
} from "./useTransactionStore";

const newTransaction: Transaction = {
  id: "new-1",
  transactionDate: "2025-03-01",
  accountNumber: "000-999888777-05",
  accountHolderName: "Chris Lee",
  amount: 75,
  status: "pending",
};

beforeEach(() => {
  resetTransactionStore();
});

describe("useTransactionStore", () => {
  it("initializes with seed transactions", () => {
    expect(useTransactionStore.getState().transactions).toEqual(
      seedTransactions,
    );
    expect(useTransactionStore.getState().sortBy).toBe("transactionDate");
    expect(useTransactionStore.getState().sortOrder).toBe("desc");
  });

  it("addTransactions appends to the list", () => {
    useTransactionStore.getState().addTransactions([newTransaction]);
    expect(useTransactionStore.getState().transactions).toHaveLength(5);
    expect(useTransactionStore.getState().transactions[4]).toEqual(
      newTransaction,
    );
  });

  it("setSort updates column and toggles order on the same column", () => {
    useTransactionStore.getState().setSort("amount");
    expect(useTransactionStore.getState().sortBy).toBe("amount");
    expect(useTransactionStore.getState().sortOrder).toBe("asc");

    useTransactionStore.getState().setSort("amount");
    expect(useTransactionStore.getState().sortOrder).toBe("desc");
  });

  it("setSort resets order to asc when changing column", () => {
    useTransactionStore.getState().setSort("amount");
    useTransactionStore.getState().setSort("amount");
    expect(useTransactionStore.getState().sortOrder).toBe("desc");

    useTransactionStore.getState().setSort("status");
    expect(useTransactionStore.getState().sortBy).toBe("status");
    expect(useTransactionStore.getState().sortOrder).toBe("asc");
  });
});
