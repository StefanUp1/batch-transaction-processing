import { type CsvHeader, REQUIRED_CSV_HEADERS } from "@/types/batchDomain";

const CANONICAL_BY_LOWER = new Map<string, CsvHeader>(
  REQUIRED_CSV_HEADERS.map((header) => [header.toLowerCase(), header]),
);

function toCanonicalHeader(header: string): CsvHeader | null {
  // Accept harmless header variations like extra spaces or different casing.
  return CANONICAL_BY_LOWER.get(header.trim().toLowerCase()) ?? null;
}

export function validateCsvHeaders(fields: string[]): string | undefined {
  const found = new Set<CsvHeader>();
  for (const field of fields) {
    const canonical = toCanonicalHeader(field);
    if (canonical) found.add(canonical);
  }
  const missing = REQUIRED_CSV_HEADERS.filter((h) => !found.has(h));
  if (missing.length > 0) {
    return `Missing required columns: ${missing.join(", ")}`;
  }
}

export function normalizeCsvRow(
  row: Record<string, string>,
  fields: string[],
): Record<CsvHeader, string> {
  // Pre-fill every required column so downstream code can safely read known keys.
  const normalized = Object.fromEntries(
    REQUIRED_CSV_HEADERS.map((h) => [h, ""]),
  ) as Record<CsvHeader, string>;

  for (const field of fields) {
    const canonical = toCanonicalHeader(field);
    if (canonical) {
      // Ignore unknown columns and store only the canonical header names we care about.
      normalized[canonical] = (row[field] ?? "").trim();
    }
  }

  return normalized;
}
