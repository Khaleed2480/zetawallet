// The server refuses longer history entries.
const HISTORY_LIMIT = 600;

const API_URL = (import.meta.env.VITE_API_URL || "https://zetawallet-backend.onrender.com").replace(/\/$/, "");

async function post(path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (res.ok) return data;
  throw Object.assign(new Error(data?.error?.message ?? data?.detail?.[0]?.msg ?? `API ${res.status}`), { status: res.status, body: data });
}

// The server reads wallet facts itself, so we send only the public address.
export async function sendMessage({ message, history, context }) {
  const res = await post("/ai/chat", {
    message,
    history: history
      .filter((m) => !m.error && m.text?.trim())
      .slice(-10)
      .map((m) => ({ role: m.role === "ai" ? "assistant" : "user", text: m.text.trim().slice(0, HISTORY_LIMIT) })),
    context: { walletAddress: context?.address ?? null, network: "gno", tokenBalances: [] },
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
