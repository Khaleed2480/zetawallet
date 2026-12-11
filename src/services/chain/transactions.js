import { api, USE_MOCK } from "@/services/api/client";

export async function getTransactions(address) {
  if (USE_MOCK) return [];
  return api(`/wallet/${address}/transactions`);
}
