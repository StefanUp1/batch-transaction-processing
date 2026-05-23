import { describe, expect, it } from "vitest";
import { VALID_CSV } from "@/test/fixtures/validCsv";
import { parseBatchCsvText } from "./parseBatchCsv";

describe("parseBatchCsvText", () => {
  it("parses a valid two-row CSV", () => {
    const result = parseBatchCsvText(VALID_CSV);

    expect(result.fileError).toBeUndefined();
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0].rowIndex).toBe(1);
    expect(result.rows[0].raw["Transaction Date"]).toBe("2025-02-20");
    expect(result.rows[1].raw["Account Holder Name"]).toBe("Jane Smith");
  });

  it("accepts headers with different casing and spacing", () => {
    const result = parseBatchCsvText(
      ` transaction date , account number , account holder name , amount 
2025-02-20,000-123456789-01,John Doe,100`,
    );

    expect(result.fileError).toBeUndefined();
    expect(result.rows[0].raw["Transaction Date"]).toBe("2025-02-20");
  });

  it("returns a file error when required headers are missing", () => {
    const result = parseBatchCsvText(
      `Transaction Date,Account Number,Amount
2025-02-20,000-123456789-01,100`,
    );

    expect(result.rows).toEqual([]);
    expect(result.fileError).toMatch(/missing required columns/i);
  });

  it("returns a file error for an empty file", () => {
    const result = parseBatchCsvText("   \n  ");

    expect(result.rows).toEqual([]);
    expect(result.fileError).toBe("CSV file is empty");
  });
});
