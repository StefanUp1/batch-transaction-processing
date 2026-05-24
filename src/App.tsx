import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { TransactionProvider } from "@/context/TransactionContext";
import { appTheme } from "@/theme";
import { HomePage } from "@/pages/HomePage/HomePage";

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
