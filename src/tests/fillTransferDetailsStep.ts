import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

import { VALID_CSV } from "@/tests/mocks/validSampleCsv";

export async function fillTransferDetailsStep(
  user: UserEvent,
  {
    batchName = "Q1 Payroll",
    approver = "Alice Chen",
    fileName = "batch.csv",
    fileContent = VALID_CSV,
  } = {},
) {
  await user.type(
    screen.getByRole("textbox", { name: /batch transfer name/i }),
    batchName,
  );

  const fileInput = screen.getByLabelText(/upload csv/i);
  await user.upload(
    fileInput,
    new File([fileContent], fileName, { type: "text/csv" }),
  );

  await user.click(screen.getByRole("combobox", { name: /approver/i }));
  await user.click(screen.getByRole("option", { name: approver }));
}
