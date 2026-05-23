/**
 * Mirror of the validation sample table in IMPLEMENTATION-PLAN.md.
 * Each row triggers exactly one expected field error so tests can pin
 * down which rule fires where.
 */
export const VALIDATION_SAMPLE_CSV = `Transaction Date,Account Number,Account Holder Name,Amount
2025/02/21,000-123456789-01,John Doe,100.00
2025-02-20,00012345678901,Jane Smith,250.50
2025-02-30,000-123456789-01,Mark Lee,75.00
2025-02-20,000-123456789-01, ,40.00
invalid-date,000-123456789-01,Eve Adams,12.34
2025-02-20,000-123456789-01,Otto Pike,-50.00
2025-02-20,000-123456789-0A,Lily Gray,99.99`;
