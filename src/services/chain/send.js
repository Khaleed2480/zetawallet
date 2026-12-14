import { api, USE_MOCK } from "@/services/api/client";

const enc = encodeURIComponent;

// Backend: GET /fees?network=gno&token=GNOT -> { fee: "0.002", symbol, gasWanted, ... }
export async function getSendFee() {
  if (USE_MOCK) return null;
  return api("/fees?network=gno&token=GNOT");
}

// Backend: GET /address/:addr/risk?network=gno -> { level, reason }. 422 = invalid address.
export async function getAddressRisk(address) {
  return api(`/address/${enc(address.trim())}/risk?network=gno`);
}

// Backend: GET /tx/:hash?network=gno -> { status: "success" | "failed" }, 404 = not indexed yet.
export async function getTxStatus(hash) {
  try {
    return await api(`/tx/${enc(hash)}?network=gno`);
  } catch (e) {
    if (e.status === 404) return { status: "unknown" };
    throw e;
  }
}