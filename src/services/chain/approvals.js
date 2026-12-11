import { api, USE_MOCK } from "@/services/api/client";

// REAL (backend dev): GET /wallet/:address/approvals
// Returns [{ id, token, tokenContract, spender, spenderName, verified, amount,
//            unlimited, grantedAt, lastUsed, network, risk: { level, note } }]
export async function getApprovals(address) {
  if (USE_MOCK) return []; // no backend yet: empty state, never fake data
  return api(`/wallet/${address}/approvals`);
}