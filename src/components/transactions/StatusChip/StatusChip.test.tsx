import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { renderWithTheme } from "@/tests/renderWithTheme";

import { StatusChip } from "./StatusChip";

describe("StatusChip", () => {
  it("shows the error message in a tooltip for failed status", async () => {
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
