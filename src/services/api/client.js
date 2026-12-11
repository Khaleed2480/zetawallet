const BASE_URL = import.meta.env.VITE_API_URL ?? "";

export const USE_MOCK = !BASE_URL; // no API URL set = backend not connected yet

export async function api(path, { method = "GET", body, signal } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json();
}
