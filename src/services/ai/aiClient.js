import { api, USE_MOCK } from "@/services/api/client";

// Backend: POST /ai/chat (read-only AI). The server reads wallet facts itself,
// so we send only the public address. Never send keys, phrases or passwords.
export async function sendMessage({ message, history, context }) {
  if (USE_MOCK) {
    return { text: "The AI service is not connected. Set VITE_API_URL and restart the app." };
  }

  return api("/ai/chat", {
    method: "POST",
    body: {
      message,
      history: history
        .filter((m) => !m.error && m.text)
        .slice(-10)
        .map((m) => ({ role: m.role === "ai" ? "assistant" : "user", text: m.text })),
      context: {
        walletAddress: context?.address ?? null,
        network: "gno",
        tokenBalances: [],
      },
    },
  });
}