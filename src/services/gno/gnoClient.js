import { api, USE_MOCK } from "@/services/api/client";

// REAL (Gno dev / backend): GET /gno/network
//   -> { name, rpc, chainId, status: "connected" | "unreachable", latestBlock }
export async function getNetworkInfo() {
  if (USE_MOCK) return null; // nothing connected yet
  return api("/gno/network");
}

// REAL: GET /gno/realms
//   -> [{ path, name, description, verified, functions: [], calls24h }]
export async function getRealms() {
  if (USE_MOCK) return [];
  return api("/gno/realms");
}