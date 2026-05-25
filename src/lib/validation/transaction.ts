import { z } from "zod";

import type { FieldErrors } from "@/types/batchDomain";

import { isValidCalendarDate } from "./isValidCalendarDate";

interface RawRowFields {
  transactionDate: string;
  accountNumber: string;
  accountHolderName: string;
  amount: string;
}

// Validate raw CSV strings first; values are converted to typed data only after they pass.
const transactionRowSchema = z.object({
  transactionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Must be a valid date in YYYY-MM-DD format")
    .refine(isValidCalendarDate, "Must be a valid date in YYYY-MM-DD format"),

  accountNumber: z
    .string()
    .regex(
      /^\d{3}-\d{9}-\d{2}$/,
      "Must match format NNN-NNNNNNNNN-NN (3 digits, 9 digits, 2 digits)",
    ),

  accountHolderName: z
    .string()
    .refine((v) => v.trim().length > 0, "Account holder name is required"),

  amount: z
    .string()
    .refine((v) => {
      const n = parseFloat(v);
      return !isNaN(n);
    }, "Must be a positive number")
    .refine((v) => {
      const n = parseFloat(v);
      return n > 0;
    }, "Must be a positive number")
    .refine((v) => {
      // Allow at most 2 decimal places
      return /^\d+(\.\d{1,2})?$/.test(v.trim());
    }, "Must be a positive number"),
});

export function validateTransactionRow(fields: RawRowFields): FieldErrors {
  const result = transactionRowSchema.safeParse(fields);
  if (result.success) return {};

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof FieldErrors;
    // Keep only the first error per field, so same field do not get multiple error messages.
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}
