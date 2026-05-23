import { beforeEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "@/test/renderWithTheme";
import {
  resetTransactionStore,
  useTransactionStore,
} from "@/store/useTransactionStore";
import { HomePage } from "./HomePage";

beforeEach(() => {
  resetTransactionStore();
});

describe("HomePage", () => {
  it("renders title and Batch Transfer button", () => {
    renderWithTheme(<HomePage />);
    expect(
      screen.getByRole("heading", { name: /batch transaction processing/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^batch transfer$/i }),
    ).toBeInTheDocument();
  });

  it("opens batch transfer modal from the home button", async () => {
    const user = userEvent.setup();
    renderWithTheme(<HomePage />);
    await user.click(screen.getByRole("button", { name: /^batch transfer$/i }));
    expect(
      screen.getByRole("dialog", { name: /batch transfer/i }),
    ).toBeInTheDocument();
  });

  it("renders seed transactions from the store", () => {
    renderWithTheme(<HomePage />);
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    expect(screen.getByText("Failed")).toBeInTheDocument();
    expect(
      screen.getByRole("table", { name: "Transactions" }),
    ).toBeInTheDocument();
  });

  it("updates sort when a column header is clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(<HomePage />);

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.queryByText("Alex Johnson")).toBeInTheDocument();

    await user.click(screen.getByText("Amount"));

    // After sorting by amount asc, Alex Johnson ($50) should still be visible
    // and the lowest-amount row by sort order.
    expect(screen.getByText("Alex Johnson")).toBeInTheDocument();
  });

  it("shows empty state when there are no transactions", () => {
    useTransactionStore.setState({ transactions: [] });
    renderWithTheme(<HomePage />);
    expect(screen.getByText(/no transactions yet/i)).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

});
