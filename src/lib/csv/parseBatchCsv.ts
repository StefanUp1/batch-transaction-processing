import Papa from "papaparse";

import type { ParseBatchCsvResult, ParsedCsvRow } from "@/types/batchDomain";

import { normalizeCsvRow, validateCsvHeaders } from "./normalizeCsvHeaders";

export async function parseBatchCsv(file: File): Promise<ParseBatchCsvResult> {
  const text = await file.text();
  return parseBatchCsvText(text);
}

export function parseBatchCsvText(csvText: string): ParseBatchCsvResult {
  const trimmed = csvText.trim();
  if (!trimmed) {
    return { rows: [], fileError: "CSV file is empty" };
  }

  // Let PapaParse split the file into named columns before we validate our domain rules.
  const result = Papa.parse<Record<string, string>>(trimmed, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  if (result.errors.length > 0) {
    return {
      rows: [],
      fileError: result.errors[0]?.message ?? "Failed to parse CSV",
    };
  }

  const fields = result.meta.fields ?? [];
  // Fail fast on missing required columns so row-level validation can assume a stable shape.
  const headerError = validateCsvHeaders(fields);
  if (headerError) {
    return { rows: [], fileError: headerError };
  }

  if (result.data.length === 0) {
    return { rows: [], fileError: "CSV file is empty" };
  }

  const rows: ParsedCsvRow[] = result.data.map((row, index) => ({
    rowIndex: index + 1,
    // Normalize header casing and whitespace once so later validation reads canonical keys.
    raw: normalizeCsvRow(row, fields),
  }));

  return { rows };
}
