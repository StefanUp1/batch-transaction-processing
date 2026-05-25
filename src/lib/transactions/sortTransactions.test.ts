import { describe, expect, it } from "vitest";

import type { Transaction } from "@/types/transaction";

import { sortTransactions } from "./sortTransactions";

const sample: Transaction[] = [
  {
    id: "1",
    transactionDate: "2025-01-10",
    accountNumber: "a",
    accountHolderName: "Alex",
    amount: 50,
    status: "failed",
  },
  {
    id: "2",
    transactionDate: "2025-02-20",
    accountNumber: "b",
    accountHolderName: "John",
    amount: 100,
    status: "pending",
  },
  {
    id: "3",
    transactionDate: "2025-01-15",
    accountNumber: "c",
    accountHolderName: "Jane",
    amount: 250,
    status: "settled",
  },
];

describe("sortTransactions", () => {
  it("sorts by column in the requested direction", () => {
    expect(
      sortTransactions(sample, "amount", "desc").map((t) => t.amount),
    ).toEqual([250, 100, 50]);
    expect(
      sortTransactions(sample, "status", "asc").map((t) => t.status),
    ).toEqual(["failed", "pending", "settled"]);
  });
});
