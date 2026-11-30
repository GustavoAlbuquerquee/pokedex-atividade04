import "./styles/tokens.css";
import "./styles/base.css";
import "./components/ui/Button.css";
import "./components/ui/Icon.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import DataGate from "./components/layout/DataGate";
import ErrorBoundary from "./components/layout/ErrorBoundary";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <DataGate>
        <App />
      </DataGate>
    </ErrorBoundary>
  </StrictMode>,
);
