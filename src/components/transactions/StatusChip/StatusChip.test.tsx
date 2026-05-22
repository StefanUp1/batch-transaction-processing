import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "@/test/renderWithTheme";
import { StatusChip } from "./StatusChip";

describe("StatusChip", () => {
  it("renders Pending", () => {
    renderWithTheme(<StatusChip status="pending" />);
    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it("renders Settled", () => {
    renderWithTheme(<StatusChip status="settled" />);
    expect(screen.getByText("Settled")).toBeInTheDocument();
  });

  it("renders Failed and shows error message in tooltip on hover", async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <StatusChip status="failed" errorMessage="Insufficient funds" />,
    );
    await user.hover(screen.getByText("Failed"));
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Insufficient funds",
    );
  });
});
