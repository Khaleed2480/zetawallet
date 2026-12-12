import { api, USE_MOCK } from "@/services/api/client";

// REAL (backend dev): GET /wallet/:address/approvals
export async function getApprovals(address) {
  if (!address || USE_MOCK) return [];
  return api(`/wallet/${address}/approvals`);
}