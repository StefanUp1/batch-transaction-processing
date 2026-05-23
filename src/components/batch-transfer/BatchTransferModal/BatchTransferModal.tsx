import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import { useBatchWizardReducer } from "@/hooks/useBatchWizardReducer/useBatchWizardReducer";
import type { WizardStep } from "@/types/batchWizard";
import { isStep1Complete } from "@/lib/batch/isStep1Complete";
import { WizardActions } from "../WizardActions/WizardActions";
import { ReviewRecordsStepPlaceholder } from "../steps/ReviewRecordsStepPlaceholder/ReviewRecordsStepPlaceholder";
import { SummaryStepPlaceholder } from "../steps/SummaryStepPlaceholder/SummaryStepPlaceholder";
import { TransferDetailsStep } from "../steps/TransferDetailsStep/TransferDetailsStep";

const STEPS = ["Transfer Details", "Review Records", "Summary"] as const;

interface BatchTransferModalProps {
  open: boolean;
  onClose: () => void;
}

export function BatchTransferModal({ open, onClose }: BatchTransferModalProps) {
  const { state, dispatch } = useBatchWizardReducer();

  const step1Complete = isStep1Complete(state);
  const isNextDisabled = state.step === 1 && !step1Complete;

  const handleClose = () => {
    dispatch({ type: "RESET" });
    onClose();
  };

  const handleNext = () => {
    if (state.step === 1 && !step1Complete) {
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
          <ReviewRecordsStepPlaceholder
            batchTransferName={state.batchTransferName}
            fileName={state.fileName}
          />
        );
      case 3:
        return <SummaryStepPlaceholder />;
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
          onSubmit={() => {}}
          isNextDisabled={isNextDisabled}
        />
      </DialogContent>
    </Dialog>
  );
}
