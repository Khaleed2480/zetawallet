import { api, USE_MOCK } from "@/services/api/client";

export async function getAlerts(address) {
  if (!address || USE_MOCK) return [];
  return api(`/wallet/${address}/alerts`);
}