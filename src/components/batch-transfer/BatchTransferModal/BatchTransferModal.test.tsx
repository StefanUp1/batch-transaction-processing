import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "@/test/renderWithTheme";
import { fillTransferDetailsStep } from "@/test/fillTransferDetailsStep";
import {
  resetTransactionStore,
  useTransactionStore,
} from "@/store/useTransactionStore";
import { BatchTransferModal } from "./BatchTransferModal";

describe("BatchTransferModal", () => {
  beforeEach(() => {
    resetTransactionStore();
  });

  it("shows step 1 transfer details form when open", () => {
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);
    expect(
      screen.getByRole("dialog", { name: /batch transfer/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: /batch transfer name/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /approver/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/upload csv/i)).toBeInTheDocument();
  });

  it("disables Next on step 1 until name, file, and approver are set", async () => {
    const user = userEvent.setup();
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);

    const nextButton = screen.getByRole("button", { name: /next/i });
    expect(nextButton).toBeDisabled();

    await user.type(
      screen.getByRole("textbox", { name: /batch transfer name/i }),
      "Payroll",
    );
    expect(nextButton).toBeDisabled();

    await user.upload(
      screen.getByLabelText(/upload csv/i),
      new File(["header"], "payroll.csv", { type: "text/csv" }),
    );
    expect(nextButton).toBeDisabled();

    await user.click(screen.getByRole("combobox", { name: /approver/i }));
    await user.click(screen.getByRole("option", { name: "Alice Chen" }));
    expect(nextButton).toBeEnabled();
  });

  it("shows a parse error on step 2 when CSV headers are invalid", async () => {
    const user = userEvent.setup();
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);

    await fillTransferDetailsStep(user, {
      batchName: "March Payroll",
      fileName: "invalid-rows.csv",
      fileContent: "not,a,valid,header\n",
    });

    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/missing required columns/i);
    expect(screen.queryByRole("table", { name: /uploaded records/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
  });

  it("shows row errors on step 2 and blocks Next when any row is invalid", async () => {
    const user = userEvent.setup();
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);

    await fillTransferDetailsStep(user, {
      batchName: "March Payroll",
      fileName: "batch.csv",
      fileContent: `Transaction Date,Account Number,Account Holder Name,Amount
2025/02/21,000-123456789-01,John Doe,100.00
2025-01-15,000-987654321-02,Jane Smith,250.50`,
    });

    await user.click(screen.getByRole("button", { name: /next/i }));

    const table = screen.getByRole("table", { name: /uploaded records/i });
    expect(within(table).getByText("John Doe")).toBeInTheDocument();
    expect(within(table).getByText("2025/02/21")).toBeInTheDocument();
    expect(screen.getByText(/2 records\b/i)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/1 of 2 rows valid/i);
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
  });

  it("navigates through steps when step 1 is complete", async () => {
    const user = userEvent.setup();
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);

    await fillTransferDetailsStep(user);
    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(screen.getByRole("table", { name: /uploaded records/i })).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next/i }));
    const summary = screen.getByLabelText(/batch summary/i);
    expect(within(summary).getByText("Q1 Payroll")).toBeInTheDocument();
    expect(within(summary).getByText("Alice Chen")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit/i })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(
      screen.getByRole("textbox", { name: /batch transfer name/i }),
    ).toHaveValue("Q1 Payroll");
  });

  it("submit adds pending transactions to the store, closes the modal, and resets the wizard", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const initialCount = useTransactionStore.getState().transactions.length;

    const { rerender } = renderWithTheme(
      <BatchTransferModal open onClose={onClose} />,
    );

    await fillTransferDetailsStep(user);
    await user.click(screen.getByRole("button", { name: /next/i }));
    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(screen.getByRole("button", { name: /submit/i })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: /submit/i }));

    expect(onClose).toHaveBeenCalledTimes(1);

    const transactions = useTransactionStore.getState().transactions;
    expect(transactions).toHaveLength(initialCount + 2);
    const added = transactions.slice(initialCount);
    expect(added.map((t) => t.accountHolderName)).toEqual([
      "John Doe",
      "Jane Smith",
    ]);
    expect(added.every((t) => t.status === "pending")).toBe(true);
    expect(added[0].amount).toBe(100);
    expect(added[1].amount).toBe(250.5);
    expect(new Set(added.map((t) => t.id)).size).toBe(2);

    rerender(<BatchTransferModal open={false} onClose={onClose} />);
    rerender(<BatchTransferModal open onClose={onClose} />);
    expect(
      screen.getByRole("textbox", { name: /batch transfer name/i }),
    ).toHaveValue("");
  });

  it("calls onClose and resets wizard when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = renderWithTheme(
      <BatchTransferModal open onClose={onClose} />,
    );

    await fillTransferDetailsStep(user);
    await user.click(screen.getByRole("button", { name: /next/i }));
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<BatchTransferModal open={false} onClose={onClose} />);
    rerender(<BatchTransferModal open onClose={onClose} />);
    expect(
      screen.getByRole("textbox", { name: /batch transfer name/i }),
    ).toHaveValue("");
  });
});
