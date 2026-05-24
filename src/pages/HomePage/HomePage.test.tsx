import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { renderWithTheme } from "@/tests/renderWithTheme";

import { HomePage } from "./HomePage";

describe("HomePage", () => {
  it("opens the batch transfer modal", async () => {
    const user = userEvent.setup();
    renderWithTheme(<HomePage />);
    await user.click(screen.getByRole("button", { name: /^batch transfer$/i }));
    await waitFor(() => {
      expect(
        screen.getByRole("dialog", { name: /batch transfer/i }),
      ).toBeInTheDocument();
    });
  });
});
