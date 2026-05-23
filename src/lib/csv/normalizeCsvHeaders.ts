import { type CsvHeader, REQUIRED_CSV_HEADERS } from "@/types/batchDomain";

/**
 * Uploaded CSVs may use different casing or spacing in header names
 * (e.g. "transaction date" vs "Transaction Date"). This map resolves
 * any recognized header to our single canonical label used everywhere else.
 */
const CANONICAL_BY_LOWER = new Map<string, CsvHeader>(
  REQUIRED_CSV_HEADERS.map((header) => [header.toLowerCase(), header]),
);

/**
 * Maps one header cell from the file to a canonical column name, or null if
 * the header is unknown (extra columns in the file are ignored later).
 */
export function toCanonicalHeader(header: string): CsvHeader | null {
  return CANONICAL_BY_LOWER.get(header.trim().toLowerCase()) ?? null;
}

/**
 * File-level check after Papa Parse: every required column must appear at
 * least once in the header row. Returns a user-facing error message, or
 * undefined when the file has all required columns.
 */
export function validateCsvHeaders(fields: string[]): string | undefined {
  const found = new Set<CsvHeader>();

  for (const field of fields) {
    const canonical = toCanonicalHeader(field);
    if (canonical) {
      found.add(canonical);
    }
  }

  const missing = REQUIRED_CSV_HEADERS.filter((header) => !found.has(header));
  if (missing.length > 0) {
    return `Missing required columns: ${missing.join(", ")}`;
  }

  return undefined;
}

/**
 * Rewrites one data row so keys always match REQUIRED_CSV_HEADERS, regardless
 * of how Papa Parse labeled columns from the file. Unknown columns are dropped;
 * missing values become "" so downstream code can read a stable shape.
 */
export function normalizeCsvRow(
  row: Record<string, string>,
  fields: string[],
): Record<CsvHeader, string> {
  const normalized = Object.fromEntries(
    REQUIRED_CSV_HEADERS.map((header) => [header, ""]),
  ) as Record<CsvHeader, string>;

  for (const field of fields) {
    const canonical = toCanonicalHeader(field);
    if (canonical) {
      normalized[canonical] = (row[field] ?? "").trim();
    }
  }

  return normalized;
}
