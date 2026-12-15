import { api, USE_MOCK } from "@/services/api/client";
import { asArray } from "@/lib/arrays";
import { isGno } from "./balances";

// Same pattern: no notifications endpoint in the backend guide, so 404 means an empty list.
export async function getNotifications(address) {
  if (!address || !isGno(address) || USE_MOCK) return [];
  try {
    const res = await api(`/wallet/${encodeURIComponent(address.toLowerCase())}/notifications?network=gno`);
    return asArray(res, "notifications");
  } catch (e) {
    if (e.status === 404) return [];
    throw e;
  }
}