import { useMemo, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import { useBatchWizardReducer } from "@/hooks/useBatchWizardReducer/useBatchWizardReducer";
import { canAdvance } from "@/lib/batch/canAdvance";
import { computeBatchSummary } from "@/lib/batch/computeBatchSummary";
import { mapValidatedRowsToTransactions } from "@/lib/batch/mapValidatedRowsToTransactions";
import { parseBatchCsv } from "@/lib/csv/parseBatchCsv";
import { validateAllRows } from "@/lib/validation/validateAllRows";
import { useTransactionStore } from "@/store/useTransactionStore";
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

export function BatchTransferModal({ open, onClose }: BatchTransferModalProps) {
  const { state, dispatch } = useBatchWizardReducer();
  const [isParsing, setIsParsing] = useState(false);
  const addTransactions = useTransactionStore((s) => s.addTransactions);

  const isNextDisabled = !canAdvance(state) || isParsing;

  const summary = useMemo(
    () => computeBatchSummary(state.validatedRows),
    [state.validatedRows],
  );
  const isSubmitDisabled = summary.count === 0;

  const handleClose = () => {
    dispatch({ type: "RESET" });
    setIsParsing(false);
    onClose();
  };

  const handleNext = async () => {
    if (state.step === 1) {
      if (!canAdvance(state) || !state.file || isParsing) {
        return;
      }

      setIsParsing(true);
      try {
        const { rows, fileError } = await parseBatchCsv(state.file);
        const validatedRows = fileError ? [] : validateAllRows(rows);
        dispatch({
          type: "PARSE_COMPLETED",
          parsedRows: rows,
          parseError: fileError ?? null,
          validatedRows,
        });
      } catch (err) {
        dispatch({
          type: "PARSE_COMPLETED",
          parsedRows: [],
          parseError:
            err instanceof Error ? err.message : "Failed to read CSV file",
          validatedRows: [],
        });
      } finally {
        setIsParsing(false);
      }
      return;
    }

    if (state.step < 3) {
      dispatch({ type: "SET_STEP", step: (state.step + 1) as WizardStep });
    }
  };

  const handleBack = () => {
    if (state.step > 1) {
      dispatch({ type: "SET_STEP", step: (state.step - 1) as WizardStep });
    }
  };

  const handleSubmit = () => {
    if (isSubmitDisabled) return;
    const transactions = mapValidatedRowsToTransactions(state.validatedRows);
    addTransactions(transactions);
    handleClose();
  };

  const renderStepContent = () => {
    switch (state.step) {
      case 1:
        return (
          <TransferDetailsStep
            batchTransferName={state.batchTransferName}
            approver={state.approver}
            fileName={state.fileName}
            dispatch={dispatch}
          />
        );
      case 2:
        return (
          <ReviewRecordsStep
            batchTransferName={state.batchTransferName}
            fileName={state.fileName}
            validatedRows={state.validatedRows}
            parseError={state.parseError}
          />
        );
      case 3:
        return (
          <SummaryStep
            batchTransferName={state.batchTransferName}
            approver={state.approver}
            fileName={state.fileName}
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
        <Stepper activeStep={state.step - 1} sx={{ mb: 3 }}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        {renderStepContent()}
        <WizardActions
          step={state.step}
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
