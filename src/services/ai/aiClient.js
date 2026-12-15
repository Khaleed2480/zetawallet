import { api, USE_MOCK } from "@/services/api/client";

// Backend: POST /ai/chat. The server reads wallet facts itself, so we send only the public address.
export async function sendMessage({ message, history, context }) {
  if (USE_MOCK) {
    return { text: "The AI service is not connected. Set VITE_API_URL and restart the app." };
  }

  const res = await api("/ai/chat", {
    method: "POST",
    body: {
      message,
      history: history
        .filter((m) => !m.error && m.text)
        .slice(-10)
        .map((m) => ({ role: m.role === "ai" ? "assistant" : "user", text: m.text })),
      context: { walletAddress: context?.address ?? null, network: "gno", tokenBalances: [] },
    },
  });

  // Never trust the shape: the chat renders this directly.
  const rows = Array.isArray(res?.card?.rows)
    ? res.card.rows
        .filter((r) => r && r.label != null)
        .map((r) => ({ label: String(r.label), value: String(r.value ?? "") }))
    : [];

  return {
    text: typeof res?.text === "string" && res.text ? res.text : "I could not generate an answer. Please try again.",
    card: rows.length ? { title: String(res.card.title ?? ""), rows } : null,
    actions: Array.isArray(res?.actions) ? res.actions : [],
    followUps: Array.isArray(res?.followUps) ? res.followUps.filter((f) => typeof f === "string") : [],
  };
}