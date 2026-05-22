import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockSeedTransactions } from "@/data/mockSeedTransactions";
import { sortTransactions } from "@/lib/transactions/sortTransactions";
import { renderWithTheme } from "@/test/renderWithTheme";
import { TransactionTable } from "./TransactionTable";

function renderTable(
  sortBy: "transactionDate" | "amount" = "transactionDate",
  sortOrder: "asc" | "desc" = "desc",
) {
  const onSort = vi.fn();
  renderWithTheme(
    <TransactionTable
      transactions={sortTransactions(mockSeedTransactions, sortBy, sortOrder)}
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSort={onSort}
    />,
  );
  return { onSort };
}

describe("TransactionTable", () => {
  it("renders all seed rows and column headers", () => {
    renderTable();
    expect(
      screen.getByRole("table", { name: "Transactions" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Transaction Date")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("Alex Johnson")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(5); // 1 header + 4 data
  });

  it("calls onSort when column header is clicked", async () => {
    const user = userEvent.setup();
    const { onSort } = renderTable();
    await user.click(screen.getByText("Amount"));
    expect(onSort).toHaveBeenCalledWith("amount");
  });

  it("displays amounts formatted as currency", () => {
    renderTable();
    expect(screen.getByText("$100.00")).toBeInTheDocument();
    expect(screen.getByText("$1,200.00")).toBeInTheDocument();
  });
});
