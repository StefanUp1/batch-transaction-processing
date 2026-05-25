import { createTheme } from "@mui/material/styles";

export const appTheme = createTheme({
  palette: {
    mode: "light",
    background: {
      default: "#F4F6FA",
      paper: "#FFFFFF",
    },
    warning: {
      main: "#EAB308",
      contrastText: "#FFFFFF",
    },
  },
});
