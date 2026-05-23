import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "@/test/renderWithTheme";
import type { Transaction } from "@/types/transaction";
import { VirtualizedTransactionTable } from "./VirtualizedTransactionTable";

function makeTransactions(count: number): Transaction[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `tx-${i}`,
    transactionDate: "2025-02-20",
    accountNumber: "507-303486503-52",
    accountHolderName: `Holder ${i}`,
    amount: 100 + i,
    status: "pending",
  }));
}

describe("VirtualizedTransactionTable", () => {
  it("renders headers + a virtualized window of rows for a 1000-row dataset", () => {
    const onSort = vi.fn();
    const transactions = makeTransactions(1000);
    renderWithTheme(
      <VirtualizedTransactionTable
        transactions={transactions}
        sortBy="transactionDate"
        sortOrder="desc"
        onSort={onSort}
      />,
    );

    expect(
      screen.getByRole("table", { name: /^transactions$/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Transaction Date")).toBeInTheDocument();
    expect(screen.getByText("Status")).toBeInTheDocument();
    expect(screen.getByRole("table")).toHaveAttribute("aria-rowcount", "1001");

    // Virtualizer should render only a small window of rows, not all 1000.
    // Note: aria-hidden padding rows are also <tr>, so we only count the
    // ones with an aria-rowindex attribute (real data rows).
    const renderedDataRows = document.querySelectorAll(
      "tr[aria-rowindex]",
    ).length;
    expect(renderedDataRows).toBeGreaterThan(0);
    expect(renderedDataRows).toBeLessThan(transactions.length);
  });

  it("forwards header clicks to onSort", async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();
    renderWithTheme(
      <VirtualizedTransactionTable
        transactions={makeTransactions(1000)}
        sortBy="transactionDate"
        sortOrder="desc"
        onSort={onSort}
      />,
    );

    await user.click(screen.getByText("Amount"));
    expect(onSort).toHaveBeenCalledWith("amount");
  });
});
