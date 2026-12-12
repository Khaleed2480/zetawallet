import { api, USE_MOCK } from "@/services/api/client";

// REAL (backend dev): GET /wallet/:address/notifications
export async function getNotifications(address) {
  if (!address || USE_MOCK) return [];
  return api(`/wallet/${address}/notifications`);
}