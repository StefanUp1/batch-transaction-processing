import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";

import { TransactionProvider } from "@/context/TransactionContext";
import { HomePage } from "@/pages/HomePage/HomePage";
import { appTheme } from "@/theme";

function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <TransactionProvider>
        <HomePage />
      </TransactionProvider>
    </ThemeProvider>
  );
}

export default App;
