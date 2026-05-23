import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

export async function fillTransferDetailsStep(
  user: UserEvent,
  {
    batchName = "Q1 Payroll",
    approver = "Alice Chen",
    fileName = "batch.csv",
    fileContent = "Transaction Date,Account Number\n",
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
