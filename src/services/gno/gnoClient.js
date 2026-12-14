import { api, apiRaw, USE_MOCK } from "@/services/api/client";

// Backend: GET /gno/network. Returns a body on 200 and on 503 (unreachable).
export async function getNetworkInfo() {
  if (USE_MOCK) return null;
  const { data } = await apiRaw("/gno/network");
  return data;
}

// Backend: GET /gno/realms?network=gno  ->  { realms: [{ path, name, description, verified, functions, calls24h }] }
export async function getRealms() {
  if (USE_MOCK) return [];
  const res = await api("/gno/realms?network=gno");
  return res.realms ?? [];
}