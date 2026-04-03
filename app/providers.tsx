"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { useState } from "react";
import { Provider } from "react-redux";
import { store } from "@/store";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  const [theme] = useState(
    () =>
      createTheme({
        cssVariables: true,
        palette: {
          mode: "light",
          primary: {
            main: "#38bdf8",
          },
          secondary: {
            main: "#f97316",
          },
          background: {
            default: "#ffffff",
            paper: "#ffffff",
          },
        },
        shape: {
          borderRadius: 18,
        },
        typography: {
          fontFamily: '"Avenir Next", "Segoe UI", "Helvetica Neue", sans-serif',
          button: {
            textTransform: "none",
            fontWeight: 700,
          },
        },
        components: {
          MuiPaper: {
            styleOverrides: {
              root: {
                backgroundImage: "none",
              },
            },
          },
          MuiDialog: {
            styleOverrides: {
              paper: {
                border: "1px solid rgba(148, 163, 184, 0.12)",
                backgroundColor: "#ffffff",
              },
            },
          },
        },
      }),
  );

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </QueryClientProvider>
    </Provider>
  );
}
