import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { type ChangeEvent, type Dispatch } from "react";

import { APPROVERS } from "@/data/approvers";
import type { WizardAction } from "@/types/batchWizard";

interface TransferDetailsStepProps {
  batchTransferName: string;
  approver: string;
  fileName: string;
  dispatch: Dispatch<WizardAction>;
}

export function TransferDetailsStep({
  batchTransferName,
  approver,
  fileName,
  dispatch,
}: TransferDetailsStepProps) {
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    dispatch({
      type: "SET_FILE",
      file,
      fileName: file?.name ?? "",
    });
    event.target.value = "";
  };

  return (
    <Stack spacing={2.5}>
      <TextField
        label="Batch Transfer Name"
        value={batchTransferName}
        onChange={(event) =>
          dispatch({ type: "SET_BATCH_NAME", value: event.target.value })
        }
        required
        fullWidth
      />
      <FormControl fullWidth required>
        <InputLabel id="approver-label">Approver</InputLabel>
        <Select
          labelId="approver-label"
          label="Approver"
          value={approver}
          onChange={(event) =>
            dispatch({ type: "SET_APPROVER", value: event.target.value })
          }
        >
          <MenuItem value="">
            <em>Select an approver</em>
          </MenuItem>
          {APPROVERS.map((name) => (
            <MenuItem key={name} value={name}>
              {name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Box>
        <Button variant="outlined" component="label">
          Upload CSV
          <input
            hidden
            type="file"
            accept=".csv,text/csv"
            aria-label="Upload CSV"
            onChange={handleFileChange}
          />
        </Button>
        {fileName ? (
          <Typography variant="body2" sx={{ mt: 1 }}>
            Selected file: {fileName}
          </Typography>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            No file selected
          </Typography>
        )}
      </Box>
    </Stack>
  );
}
