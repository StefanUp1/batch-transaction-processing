import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { appTheme } from "@/theme";
import { HomePage } from "@/pages/HomePage/HomePage";

function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <HomePage />
    </ThemeProvider>
  );
}

export default App;
