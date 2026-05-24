import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "@/test/renderWithTheme";
import { fillTransferDetailsStep } from "@/test/fillTransferDetailsStep";
import { resetTransactionStore, useTransactionStore } from "@/store/useTransactionStore";
import { BatchTransferModal } from "./BatchTransferModal";

describe("BatchTransferModal", () => {
  beforeEach(() => {
    resetTransactionStore();
  });

  it("submits a valid batch and adds pending transactions to the store", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const initialCount = useTransactionStore.getState().transactions.length;

    renderWithTheme(<BatchTransferModal open onClose={onClose} />);

    await fillTransferDetailsStep(user);
    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(screen.getByText("John Doe")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(within(screen.getByLabelText(/batch summary/i)).getByText("Q1 Payroll")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /submit/i }));

    expect(onClose).toHaveBeenCalled();
    const added = useTransactionStore.getState().transactions.slice(initialCount);
    expect(added).toHaveLength(2);
    expect(added.every((t) => t.status === "pending")).toBe(true);
  });

  it("shows a file error and disables Next when CSV headers are invalid", async () => {
    const user = userEvent.setup();
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);

    await fillTransferDetailsStep(user, {
      fileContent: "not,a,valid,header\n",
      fileName: "bad.csv",
    });
    await user.click(screen.getByRole("button", { name: /next/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/missing required columns/i);
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
  });

  it("blocks Next on step 2 when any row is invalid", async () => {
    const user = userEvent.setup();
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);

    await fillTransferDetailsStep(user, {
      fileContent: `Transaction Date,Account Number,Account Holder Name,Amount
2025/02/21,000-123456789-01,John Doe,100.00`,
    });
    await user.click(screen.getByRole("button", { name: /next/i }));

    expect(screen.getByRole("status")).toHaveTextContent(/0 of 1 row valid/i);
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
  });
});
