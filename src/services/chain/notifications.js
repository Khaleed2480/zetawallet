import { api, USE_MOCK } from "@/services/api/client";

// REAL (backend dev): GET /wallet/:address/notifications
// Returns [{ id, kind: "success"|"pending"|"failed"|"alert"|"ai"|"network",
//            title, detail, time, read, link? }]
export async function getNotifications(address) {
  if (USE_MOCK) return [];
  return api(`/wallet/${address}/notifications`);
}