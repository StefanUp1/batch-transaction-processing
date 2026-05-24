import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";

import {
  TransactionProvider,
  type TransactionStore,
  useTransactions,
} from "@/context/TransactionContext";
import { appTheme } from "@/theme";

function TransactionStateCapture({
  stateRef,
  children,
}: {
  stateRef: { current: TransactionStore | null };
  children: ReactNode;
}) {
  stateRef.current = useTransactions();
  return children;
}

export function renderWithTheme(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  const stateRef: { current: TransactionStore | null } = { current: null };

  const result = render(ui, {
    wrapper: ({ children }) => (
      <ThemeProvider theme={appTheme}>
        <CssBaseline />
        <TransactionProvider>
          <TransactionStateCapture stateRef={stateRef}>
            {children}
          </TransactionStateCapture>
        </TransactionProvider>
      </ThemeProvider>
    ),
    ...options,
  });

  return {
    ...result,
    getTransactions: () => stateRef.current!.transactions,
  };
}
