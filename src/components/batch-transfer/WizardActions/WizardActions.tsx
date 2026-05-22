import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { WizardStep } from "@/hooks/useBatchWizardReducer/useBatchWizardReducer";

interface WizardActionsProps {
  step: WizardStep;
  onCancel: () => void;
  onBack: () => void;
  onNext: () => void;
  onSubmit: () => void;
  isNextDisabled?: boolean;
  isSubmitDisabled?: boolean;
}

export function WizardActions({
  step,
  onCancel,
  onBack,
  onNext,
  onSubmit,
  isNextDisabled = false,
  isSubmitDisabled = true,
}: WizardActionsProps) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", pt: 2 }}>
      <Button onClick={onCancel}>Cancel</Button>
      <Box sx={{ display: "flex", gap: 1 }}>
        {step > 1 && (
          <Button variant="outlined" onClick={onBack}>
            Back
          </Button>
        )}
        {step < 3 ? (
          <Button
            variant="contained"
            onClick={onNext}
            disabled={isNextDisabled}
          >
            Next
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={onSubmit}
            disabled={isSubmitDisabled}
          >
            Submit
          </Button>
        )}
      </Box>
    </Box>
  );
}
