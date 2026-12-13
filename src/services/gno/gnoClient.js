import { apiRaw, USE_MOCK } from "@/services/api/client";

// Backend: GET /gno/network. Returns a body on 200 and on 503 (unreachable).
export async function getNetworkInfo() {
  if (USE_MOCK) return null;
  const { data } = await apiRaw("/gno/network");
  return data;
}

// No realms endpoint exists in the backend guide yet. Keep the sample preview.
export async function getRealms() {
  return [];
}