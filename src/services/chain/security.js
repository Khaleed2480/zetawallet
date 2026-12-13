import { api, USE_MOCK } from "@/services/api/client";
import { isGno } from "./balances";

// Backend: GET /wallet/:address/alerts?network=gno (failed outgoing transfers only for now)
export async function getAlerts(address) {
  if (!address || !isGno(address) || USE_MOCK) return [];
  const res = await api(`/wallet/${encodeURIComponent(address.toLowerCase())}/alerts?network=gno`);
  return (res.alerts ?? []).map((a) => ({
    id: a.transaction_hash,
    level: "review",
    title: "Failed transfer",
    detail: [a.description, a.recommended_action].filter(Boolean).join(" "),
    action: { label: "View transactions", to: "/app/transactions" },
  }));
}