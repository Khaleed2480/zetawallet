import { api, USE_MOCK } from "@/services/api/client";
import { isGno } from "./balances";

const toSeries = (arr = []) =>
  arr.map((p) => ({ label: p.label ?? p.date ?? "", value: Number(p.value ?? p.value_usd ?? 0) }));

// Backend: GET /wallet/:address/portfolio?network=gno
export async function getPortfolioSeries(address) {
  const empty = { "7D": [], "30D": [] };
  if (!address || !isGno(address) || USE_MOCK) return empty;
  try {
    const res = await api(`/wallet/${encodeURIComponent(address.toLowerCase())}/portfolio?network=gno`);
    return { "7D": toSeries(res.charts?.last_7_days), "30D": toSeries(res.charts?.last_30_days) };
  } catch {
    return empty; // USD history is unavailable anyway
  }
}