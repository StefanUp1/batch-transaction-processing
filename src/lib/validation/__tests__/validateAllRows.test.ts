import { describe, expect, it } from "vitest";

import { parseBatchCsvText } from "@/lib/csv/parseBatchCsv";
import { VALIDATION_SAMPLE_CSV } from "@/tests/mocks/validationSampleCsv";
import { VALID_CSV } from "@/tests/mocks/validSampleCsv";

import { validateAllRows } from "../validateAllRows";

function parse(text: string) {
  const result = parseBatchCsvText(text);
  if (result.fileError) throw new Error(result.fileError);
  return result.rows;
}

describe("validateAllRows", () => {
  it("marks all rows valid for a clean CSV", () => {
    const validated = validateAllRows(parse(VALID_CSV));
    expect(validated.every((r) => r.isValid)).toBe(true);
  });

  it("flags the expected field error on each row of the validation sample", () => {
    const validated = validateAllRows(parse(VALIDATION_SAMPLE_CSV));
    const byRow = Object.fromEntries(
      validated.map((r) => [r.rowIndex, r.errors]),
    );

    expect(byRow[1].transactionDate).toBeDefined();
    expect(byRow[2].accountNumber).toBeDefined();
    expect(byRow[3].transactionDate).toBeDefined();
    expect(byRow[4].accountHolderName).toBeDefined();
    expect(byRow[5].transactionDate).toBeDefined();
    expect(byRow[6].amount).toBeDefined();
    expect(byRow[7].accountNumber).toBeDefined();
  });
});
