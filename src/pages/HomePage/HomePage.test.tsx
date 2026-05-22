import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "@/test/renderWithTheme";
import { HomePage } from "./HomePage";

describe("HomePage", () => {
  it("renders title and Batch Transfer button", () => {
    renderWithTheme(<HomePage />);
    expect(
      screen.getByRole("heading", { name: /batch transaction processing/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /batch transfer/i }),
    ).toBeInTheDocument();
  });

  it("renders seed transactions in the table", () => {
    renderWithTheme(<HomePage />);
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });
});
