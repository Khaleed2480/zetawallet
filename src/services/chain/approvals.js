import { api, USE_MOCK } from "@/services/api/client";
import { asArray } from "@/lib/arrays";
import { isGno } from "./balances";

// The backend guide has no approvals endpoint yet. A 404 means "not available", which is
// an empty list, not an error. Any other failure still surfaces as an error card.
export async function getApprovals(address) {
  if (!address || !isGno(address) || USE_MOCK) return [];
  try {
    const res = await api(`/wallet/${encodeURIComponent(address.toLowerCase())}/approvals?network=gno`);
    return asArray(res, "approvals");
  } catch (e) {
    if (e.status === 404) return [];
    throw e;
  }
}