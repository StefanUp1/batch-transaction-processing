import { describe, expect, it } from "vitest";
import type { Transaction } from "@/types/transaction";
import { sortTransactions } from "./sortTransactions";

const sample: Transaction[] = [
  {
    id: "1",
    transactionDate: "2025-01-10",
    accountNumber: "000-111222333-03",
    accountHolderName: "Alex",
    amount: 50,
    status: "failed",
  },
  {
    id: "2",
    transactionDate: "2025-02-20",
    accountNumber: "000-123456789-01",
    accountHolderName: "John",
    amount: 100,
    status: "pending",
  },
  {
    id: "3",
    transactionDate: "2025-01-15",
    accountNumber: "000-987654321-02",
    accountHolderName: "Jane",
    amount: 250.5,
    status: "settled",
  },
];

describe("sortTransactions", () => {
  it("sorts by transactionDate ascending", () => {
    const result = sortTransactions(sample, "transactionDate", "asc");
    expect(result.map((t) => t.id)).toEqual(["1", "3", "2"]);
  });

  it("sorts by amount descending", () => {
    const result = sortTransactions(sample, "amount", "desc");
    expect(result.map((t) => t.amount)).toEqual([250.5, 100, 50]);
  });

  it("sorts by status ascending (failed, pending, settled)", () => {
    const result = sortTransactions(sample, "status", "asc");
    expect(result.map((t) => t.status)).toEqual(["failed", "pending", "settled"]);
  });

  it("does not mutate the 'input' array data", () => {
    const copy = [...sample];
    sortTransactions(sample, "amount", "asc");
    expect(sample).toEqual(copy);
  });
});
