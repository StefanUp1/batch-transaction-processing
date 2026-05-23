import { describe, expect, it } from "vitest";
import { parseBatchCsvText } from "@/lib/csv/parseBatchCsv";
import { VALID_CSV } from "@/test/fixtures/validCsv";
import { VALIDATION_SAMPLE_CSV } from "@/test/fixtures/validationSampleCsv";
import { validateAllRows } from "./validateAllRows";

function parse(text: string) {
  const result = parseBatchCsvText(text);
  if (result.fileError) throw new Error(result.fileError);
  return result.rows;
}

describe("validateAllRows", () => {
  it("returns isValid=true with no errors for a clean CSV", () => {
    const validated = validateAllRows(parse(VALID_CSV));
    expect(validated).toHaveLength(2);
    for (const row of validated) {
      expect(row.isValid).toBe(true);
      expect(row.errors).toEqual({});
    }
  });

  it("flags one expected field error per row in the validation sample", () => {
    const validated = validateAllRows(parse(VALIDATION_SAMPLE_CSV));
    expect(validated).toHaveLength(7);
    expect(validated.every((r) => !r.isValid)).toBe(true);

    const errorsByRow = Object.fromEntries(
      validated.map((r) => [r.rowIndex, r.errors]),
    );

    expect(errorsByRow[1].transactionDate).toMatch(/yyyy-mm-dd/i);
    expect(errorsByRow[2].accountNumber).toMatch(/3 digits, 9 digits, 2 digits/i);
    expect(errorsByRow[3].transactionDate).toMatch(/yyyy-mm-dd/i);
    expect(errorsByRow[4].accountHolderName).toMatch(/required/i);
    expect(errorsByRow[5].transactionDate).toMatch(/yyyy-mm-dd/i);
    expect(errorsByRow[6].amount).toMatch(/positive/i);
    expect(errorsByRow[7].accountNumber).toMatch(/3 digits, 9 digits, 2 digits/i);
  });

  it("rejects amount = 0, non-numeric, and >2 decimal places", () => {
    const csv = `Transaction Date,Account Number,Account Holder Name,Amount
2025-02-20,000-123456789-01,A,0
2025-02-20,000-123456789-01,B,abc
2025-02-20,000-123456789-01,C,1.234`;
    const validated = validateAllRows(parse(csv));
    expect(validated.every((r) => !!r.errors.amount)).toBe(true);
  });
});
