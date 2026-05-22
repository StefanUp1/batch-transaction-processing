import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "@/test/renderWithTheme";
import { BatchTransferModal } from "./BatchTransferModal";

describe("BatchTransferModal", () => {
  it("shows step 1 placeholder when open", () => {
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);
    expect(
      screen.getByRole("dialog", { name: /batch transfer/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/transfer details form will be implemented/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Transfer Details")).toBeInTheDocument();
  });

  it("navigates through placeholder steps with Next and Back", async () => {
    const user = userEvent.setup();
    renderWithTheme(<BatchTransferModal open onClose={() => {}} />);

    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(
      screen.getByText(/review uploaded records and validation/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(
      screen.getByText(/batch summary and submit confirmation/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit/i })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(
      screen.getByText(/review uploaded records and validation/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(
      screen.getByText(/transfer details form will be implemented/i),
    ).toBeInTheDocument();
  });

  it("calls onClose and resets wizard when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = renderWithTheme(
      <BatchTransferModal open onClose={onClose} />,
    );

    await user.click(screen.getByRole("button", { name: /next/i }));
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<BatchTransferModal open={false} onClose={onClose} />);
    rerender(<BatchTransferModal open onClose={onClose} />);
    expect(
      screen.getByText(/transfer details form will be implemented/i),
    ).toBeInTheDocument();
  });
});
