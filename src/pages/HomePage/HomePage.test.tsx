import { beforeEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "@/test/renderWithTheme";
import { resetTransactionStore } from "@/store/useTransactionStore";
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
  });

  it("updates sort when a column header is clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(<HomePage />);

    const rowsBefore = screen.getAllByRole("row").slice(1);
    expect(rowsBefore[0]).toHaveTextContent("John Doe");

    await user.click(screen.getByText("Amount"));

    const rowsAfter = screen.getAllByRole("row").slice(1);
    expect(rowsAfter[0]).toHaveTextContent("Alex Johnson");
  });
});
