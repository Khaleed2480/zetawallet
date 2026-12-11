import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import { WalletProvider } from "@/hooks/useWallet";
import { ChatProvider } from "@/hooks/useChat";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <WalletProvider>
        <ChatProvider>
          <App />
        </ChatProvider>
      </WalletProvider>
    </BrowserRouter>
  </StrictMode>
);