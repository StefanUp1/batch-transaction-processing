import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "@/test/renderWithTheme";
import { SummaryStep } from "./SummaryStep";

describe("SummaryStep", () => {
  it("renders batch metadata and summary stats", () => {
    renderWithTheme(
      <SummaryStep
        batchTransferName="Q1 Payroll"
        approver="Alice Chen"
        fileName="batch.csv"
        summary={{ count: 3, total: 600.5, average: 200.1666 }}
      />,
    );

    expect(screen.getByText("Q1 Payroll")).toBeInTheDocument();
    expect(screen.getByText("Alice Chen")).toBeInTheDocument();
    expect(screen.getByText("batch.csv")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("$600.50")).toBeInTheDocument();
    expect(screen.getByText("$200.17")).toBeInTheDocument();
  });
});
