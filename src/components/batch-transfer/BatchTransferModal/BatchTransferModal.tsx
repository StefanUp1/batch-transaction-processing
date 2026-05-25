import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import { useMemo, useState } from "react";

import { useTransactions } from "@/context/TransactionContext";
import { useBatchWizardReducer } from "@/hooks/useBatchWizardReducer";
import { canAdvance } from "@/lib/batch/canAdvance";
import { computeBatchSummary } from "@/lib/batch/computeBatchSummary";
import { mapValidatedRowsToTransactions } from "@/lib/batch/mapValidatedRowsToTransactions";
import { parseBatchCsv } from "@/lib/csv/parseBatchCsv";
import { validateAllRows } from "@/lib/validation/validateAllRows";
import type { WizardStep } from "@/types/batchWizard";

import { ReviewRecordsStep } from "../steps/ReviewRecordsStep/ReviewRecordsStep";
import { SummaryStep } from "../steps/SummaryStep/SummaryStep";
import { TransferDetailsStep } from "../steps/TransferDetailsStep/TransferDetailsStep";
import { WizardActions } from "../WizardActions/WizardActions";

const STEPS = ["Transfer Details", "Review Records", "Summary"] as const;

interface BatchTransferModalProps {
  open: boolean;
  onClose: () => void;
}

export default function BatchTransferModal({
  open,
  onClose,
}: BatchTransferModalProps) {
  const { addTransactions } = useTransactions();
  const { state: wizardState, dispatch } = useBatchWizardReducer();
  const [isParsing, setIsParsing] = useState(false);

  const isNextDisabled = !canAdvance(wizardState) || isParsing;

  const summary = useMemo(
    () => computeBatchSummary(wizardState.validatedRows),
    [wizardState.validatedRows],
  );
  const isSubmitDisabled = summary.count === 0;

  const handleClose = () => {
    dispatch({ type: "RESET" });
    setIsParsing(false);
    onClose();
  };

  const handleNext = async () => {
    if (wizardState.step === 1) {
      if (!canAdvance(wizardState) || !wizardState.file || isParsing) {
        return;
      }

      if (wizardState.hasParsedCurrentFile) {
        dispatch({ type: "SET_STEP", step: 2 });
        return;
      }

      setIsParsing(true);
      try {
        const { rows, fileError } = await parseBatchCsv(wizardState.file);
        dispatch({
          type: "PARSE_COMPLETED",
          parseError: fileError ?? null,
          validatedRows: fileError ? [] : validateAllRows(rows),
        });
      } catch (err) {
        dispatch({
          type: "PARSE_COMPLETED",
          parseError:
            err instanceof Error ? err.message : "Failed to read CSV file",
          validatedRows: [],
        });
      } finally {
        setIsParsing(false);
      }
      return;
    }

    if (wizardState.step < 3) {
      dispatch({
        type: "SET_STEP",
        step: (wizardState.step + 1) as WizardStep,
      });
    }
  };

  const handleBack = () => {
    if (wizardState.step > 1) {
      dispatch({
        type: "SET_STEP",
        step: (wizardState.step - 1) as WizardStep,
      });
    }
  };

  const handleSubmit = () => {
    if (isSubmitDisabled) return;
    const transactions = mapValidatedRowsToTransactions(
      wizardState.validatedRows,
    );
    addTransactions(transactions);
    handleClose();
  };

  const renderStepContent = () => {
    switch (wizardState.step) {
      case 1:
        return (
          <TransferDetailsStep
            batchTransferName={wizardState.batchTransferName}
            approver={wizardState.approver}
            fileName={wizardState.fileName}
            dispatch={dispatch}
          />
        );
      case 2:
        return (
          <ReviewRecordsStep
            batchTransferName={wizardState.batchTransferName}
            fileName={wizardState.fileName}
            validatedRows={wizardState.validatedRows}
            parseError={wizardState.parseError}
          />
        );
      case 3:
        return (
          <SummaryStep
            batchTransferName={wizardState.batchTransferName}
            approver={wizardState.approver}
            fileName={wizardState.fileName}
            summary={summary}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="batch-transfer-title"
    >
      <DialogTitle id="batch-transfer-title">Batch Transfer</DialogTitle>
      <DialogContent>
        <Stepper activeStep={wizardState.step - 1} sx={{ mb: 3 }}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        {renderStepContent()}
        <WizardActions
          step={wizardState.step}
          onCancel={handleClose}
          onBack={handleBack}
          onNext={handleNext}
          onSubmit={handleSubmit}
          isNextDisabled={isNextDisabled}
          isSubmitDisabled={isSubmitDisabled}
        />
      </DialogContent>
    </Dialog>
  );
}
