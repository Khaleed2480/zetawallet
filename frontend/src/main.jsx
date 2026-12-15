import "./lib/buffer";
import "./lib/theme";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import "./index.css";
import AppRoutes from "./routes";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import { WalletProvider } from "@/hooks/useWallet";
import { ChatProvider } from "@/hooks/useChat";

const Router = import.meta.env.MODE === "extension" ? HashRouter : BrowserRouter;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Router>
      <WalletProvider>
        <ChatProvider>
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
        </ChatProvider>
      </WalletProvider>
    </Router>
  </StrictMode>
);
