import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "@/test/renderWithTheme";
import { fillTransferDetailsStep } from "@/test/fillTransferDetailsStep";
import { BatchTransferModal } from "./BatchTransferModal";

describe("BatchTransferModal", () => {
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

  it("allows Next on step 1 with any CSV file and shows upload stub on step 2", async () => {
    const user = userEvent.setup();
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);

    await fillTransferDetailsStep(user, {
      batchName: "March Payroll",
      fileName: "invalid-rows.csv",
      fileContent: "not,a,valid,header\n",
    });

    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(
      screen.getByText(/upload complete for "March Payroll"/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/invalid-rows\.csv/i)).toBeInTheDocument();
  });

  it("navigates through steps when step 1 is complete", async () => {
    const user = userEvent.setup();
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);

    await fillTransferDetailsStep(user);
    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(screen.getByText(/upload complete/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(
      screen.getByText(/batch summary and submit confirmation/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit/i })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getByText(/upload complete/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(
      screen.getByRole("textbox", { name: /batch transfer name/i }),
    ).toHaveValue("Q1 Payroll");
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
