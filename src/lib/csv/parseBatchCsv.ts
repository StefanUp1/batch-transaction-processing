import Papa from "papaparse";
import type { ParseBatchCsvResult, ParsedCsvRow } from "@/types/batchDomain";
import { normalizeCsvRow, validateCsvHeaders } from "./normalizeCsvHeaders";

/**
 * Reads an uploaded file from Step 1 and returns parsed rows (or a file-level error).
 * Row validation is a separate step — this only handles CSV structure.
 */
export async function parseBatchCsv(file: File): Promise<ParseBatchCsvResult> {
  const text = await file.text();
  return parseBatchCsvText(text);
}

/**
 * Core parser used by `parseBatchCsv` and by unit tests (tests pass strings
 * directly so they do not need to construct `File` objects).
 *
 * Returns `{ rows }` on success, or `{ rows: [], fileError }` when the file
 * cannot be read as a valid batch CSV (empty, malformed, or missing columns).
 */
export function parseBatchCsvText(csvText: string): ParseBatchCsvResult {
  const trimmed = csvText.trim();
  if (!trimmed) {
    return { rows: [], fileError: "CSV file is empty" };
  }

  const result = Papa.parse<Record<string, string>>(trimmed, {
    header: true, // first row = column names; each row becomes an object
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  if (result.errors.length > 0) {
    return {
      rows: [],
      fileError: result.errors[0]?.message ?? "Failed to parse CSV",
    };
  }

  const fields = result.meta.fields ?? [];
  const headerError = validateCsvHeaders(fields);
  if (headerError) {
    return { rows: [], fileError: headerError };
  }

  // Headers OK but no data rows (e.g. header line only)
  if (result.data.length === 0) {
    return { rows: [], fileError: "CSV file is empty" };
  }

  const rows: ParsedCsvRow[] = result.data.map((row, index) => ({
    rowIndex: index + 1, // 1-based for user-facing "Row 3" in Step 2
    raw: normalizeCsvRow(row, fields),
  }));

  return { rows };
}
