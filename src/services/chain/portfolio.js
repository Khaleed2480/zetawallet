import { api, USE_MOCK } from "@/services/api/client";

export async function getPortfolioSeries(address) {
  if (!address || USE_MOCK) return { "7D": [], "30D": [] };
  return api(`/wallet/${address}/portfolio`);
}