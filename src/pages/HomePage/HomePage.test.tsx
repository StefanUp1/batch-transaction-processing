import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "@/test/renderWithTheme";
import { HomePage } from "./HomePage";

describe("HomePage", () => {
  it("opens the batch transfer modal", async () => {
    const user = userEvent.setup();
    renderWithTheme(<HomePage />);
    await user.click(screen.getByRole("button", { name: /^batch transfer$/i }));
    expect(screen.getByRole("dialog", { name: /batch transfer/i })).toBeInTheDocument();
  });
});
