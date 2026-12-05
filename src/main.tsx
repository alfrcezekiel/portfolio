import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@/index.css";
import App from "@/App";
import { ThemeProvider } from "@/context/theme-context";
import { UiProvider } from "@/context/ui-provider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <UiProvider>
        <App />
      </UiProvider>
    </ThemeProvider>
  </StrictMode>,
);
