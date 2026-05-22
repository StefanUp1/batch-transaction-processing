import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import {
  useBatchWizardReducer,
  type WizardStep,
} from "@/hooks/useBatchWizardReducer/useBatchWizardReducer";
import { WizardActions } from "../WizardActions/WizardActions";
import { ReviewRecordsStepPlaceholder } from "../steps/ReviewRecordsStepPlaceholder/ReviewRecordsStepPlaceholder";
import { SummaryStepPlaceholder } from "../steps/SummaryStepPlaceholder/SummaryStepPlaceholder";
import { TransferDetailsStepPlaceholder } from "../steps/TransferDetailsStepPlaceholder/TransferDetailsStepPlaceholder";

const STEPS = ["Transfer Details", "Review Records", "Summary"] as const;

interface BatchTransferModalProps {
  open: boolean;
  onClose: () => void;
}

function renderStepContent(step: WizardStep) {
  switch (step) {
    case 1:
      return <TransferDetailsStepPlaceholder />;
    case 2:
      return <ReviewRecordsStepPlaceholder />;
    case 3:
      return <SummaryStepPlaceholder />;
    default:
      return null;
  }
}

export function BatchTransferModal({ open, onClose }: BatchTransferModalProps) {
  const { state, dispatch } = useBatchWizardReducer();

  const handleClose = () => {
    dispatch({ type: "RESET" });
    onClose();
  };

  const handleNext = () => {
    if (state.step < 3) {
      dispatch({ type: "SET_STEP", step: (state.step + 1) as WizardStep });
    }
  };

  const handleBack = () => {
    if (state.step > 1) {
      dispatch({ type: "SET_STEP", step: (state.step - 1) as WizardStep });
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
        {renderStepContent(state.step)}
        <WizardActions
          step={state.step}
          onCancel={handleClose}
          onBack={handleBack}
          onNext={handleNext}
          onSubmit={() => {}}
        />
      </DialogContent>
    </Dialog>
  );
}
