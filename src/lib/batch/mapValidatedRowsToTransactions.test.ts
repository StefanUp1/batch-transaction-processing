import { describe, expect, it } from "vitest";
import type { ValidatedRow } from "@/types/batchDomain";
import { mapValidatedRowsToTransactions } from "./mapValidatedRowsToTransactions";

function makeRow(
  rowIndex: number,
  overrides: Partial<{
    date: string;
    account: string;
    holder: string;
    amount: string;
    isValid: boolean;
  }> = {},
): ValidatedRow {
  const {
    date = "2025-02-20",
    account = "000-123456789-01",
    holder = "John Doe",
    amount = "100.00",
    isValid = true,
  } = overrides;
  return {
    rowIndex,
    raw: {
      "Transaction Date": date,
      "Account Number": account,
      "Account Holder Name": holder,
      Amount: amount,
    },
    errors: isValid ? {} : { amount: "Must be a positive number" },
    isValid,
  };
}

describe("mapValidatedRowsToTransactions", () => {
  let counter = 0;
  const generateId = () => `id-${++counter}`;

  it("maps valid rows with status=pending and parsed amount", () => {
    counter = 0;
    const result = mapValidatedRowsToTransactions(
      [
        makeRow(1, { amount: "100.00" }),
        makeRow(2, { holder: "  Jane Smith  ", amount: "250.50" }),
      ],
      { generateId },
    );

    expect(result).toEqual([
      {
        id: "id-1",
        transactionDate: "2025-02-20",
        accountNumber: "000-123456789-01",
        accountHolderName: "John Doe",
        amount: 100,
        status: "pending",
      },
      {
        id: "id-2",
        transactionDate: "2025-02-20",
        accountNumber: "000-123456789-01",
        accountHolderName: "Jane Smith",
        amount: 250.5,
        status: "pending",
      },
    ]);
  });

  it("skips rows that are not valid", () => {
    counter = 0;
    const result = mapValidatedRowsToTransactions(
      [
        makeRow(1, { amount: "100.00" }),
        makeRow(2, { isValid: false, amount: "not a number" }),
      ],
      { generateId },
    );
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("id-1");
  });
});
