import { describe, expect, it } from "vitest";

import { VALID_CSV } from "@/tests/mocks/validSampleCsv";

import { parseBatchCsvText } from "../parseBatchCsv";

describe("parseBatchCsvText", () => {
  it("parses rows with normalized headers", () => {
    const result = parseBatchCsvText(VALID_CSV);
    expect(result.fileError).toBeUndefined();
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0].raw["Transaction Date"]).toBe("2025-02-20");
    expect(result.rows[1].raw["Account Holder Name"]).toBe("Jane Smith");
  });

  it("returns a file error for empty or invalid files", () => {
    expect(parseBatchCsvText("").fileError).toBe("CSV file is empty");
    expect(
      parseBatchCsvText("Transaction Date,Amount\n2025-02-20,100").fileError,
    ).toMatch(/missing required columns/i);
  });
});
