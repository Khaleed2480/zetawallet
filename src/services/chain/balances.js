import { api, USE_MOCK } from "@/services/api/client";

export const isGno = (a) => typeof a === "string" && a.startsWith("g1");

const enc = encodeURIComponent;

// When the balance is unavailable (503), the backend may still report the latest
// incoming transfer it found in the indexer. We keep it so Activity can show it.
const reportedIncoming = new Map();
export const getReportedIncoming = (address) => reportedIncoming.get(address) ?? null;

// Backend: GET /wallet/:address/tokens?network=gno
// availability.balance: "current" | "last_verified" (HTTP 200) | "unavailable" (HTTP 503)
export async function getTokens(address) {
  if (!address || !isGno(address) || USE_MOCK) return [];
  const a = address.toLowerCase();

  try {
    const res = await api(`/wallet/${enc(a)}/tokens?network=gno`);
    reportedIncoming.delete(a);
    const state = res.availability?.balance ?? "current";
    const verifiedAt = res.balance_verified_at ?? res.availability?.balance_verified_at ?? null;

    return (res.tokens ?? []).map((t) => ({
      symbol: t.symbol,
      name: t.name,
      network: "Onyx",
      balance: parseFloat(t.balance),
      balanceText: t.balance,
      decimals: t.decimals,
      price: t.usd_price ?? null,
      change: t.price_change_24h_pct ?? null,
      color: t.color ?? "#F97316",
      contract: t.contract_address ?? null,
      balanceState: state, // "current" or "last_verified"
      verifiedAt: t.balance_verified_at ?? verifiedAt,
    }));
  } catch (e) {
    // 503 = balance unavailable. The JSON body can still carry the latest receipt.
    const latest = e.body?.indexed_activity?.latest_incoming_transfer;
    if (latest) reportedIncoming.set(a, latest);
    throw e; // the screens show "Balance unavailable" with Try again
  }
}