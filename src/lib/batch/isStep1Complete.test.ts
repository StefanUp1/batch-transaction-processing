import { describe, expect, it } from "vitest";
import { isStep1Complete } from "./isStep1Complete";

describe("isStep1Complete", () => {
  const file = new File(["a"], "batch.csv", { type: "text/csv" });

  it("returns false when any field is missing", () => {
    expect(
      isStep1Complete({
        batchTransferName: "",
        approver: "Alice Chen",
        file,
      }),
    ).toBe(false);
    expect(
      isStep1Complete({
        batchTransferName: "Payroll",
        approver: "",
        file,
      }),
    ).toBe(false);
    expect(
      isStep1Complete({
        batchTransferName: "Payroll",
        approver: "Alice Chen",
        file: null,
      }),
    ).toBe(false);
  });

  it("returns false when batch name is whitespace only", () => {
    expect(
      isStep1Complete({
        batchTransferName: "   ",
        approver: "Alice Chen",
        file,
      }),
    ).toBe(false);
  });

  it("returns true when name, approver, and file are set", () => {
    expect(
      isStep1Complete({
        batchTransferName: "Payroll",
        approver: "Alice Chen",
        file,
      }),
    ).toBe(true);
  });
});
