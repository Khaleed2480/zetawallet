const BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export const USE_MOCK = !BASE_URL; // no API URL set = backend not connected

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const inflight = new Map(); // same request in progress, shared
const cache = new Map();    // recent successes
const failures = new Map(); // recent failures, so a broken endpoint is not hammered
const TTL = 10_000;
const FAIL_TTL = 15_000;

// "Try again" buttons call this, so a manual retry always goes to the server.
export function clearApiCache() {
  cache.clear();
  failures.clear();
}

async function fetchOnce(path, { method, body, signal }) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON gateway response */
  }
  if (res.ok) return data;
  const err = new Error(data?.error?.message ?? data?.detail?.[0]?.msg ?? `API ${res.status}`);
  err.status = res.status;
  err.body = data;
  throw err;
}

export async function api(path, { method = "GET", body, signal } = {}) {
  if (method !== "GET") return fetchOnce(path, { method, body, signal });

  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  const failed = failures.get(path);
  if (failed && Date.now() - failed.at < FAIL_TTL) throw failed.err;

  if (inflight.has(path)) return inflight.get(path);

  const run = (async () => {
    let lastError;
    for (let i = 0; i < 2; i++) {
      try {
        const data = await fetchOnce(path, { method, signal });
        cache.set(path, { data, at: Date.now() });
        failures.delete(path);
        return data;
      } catch (e) {
        lastError = e;
        if (e.status && e.status !== 503) break; // only retry temporary 503s
        if (i === 0) await wait(2500);
      }
    }
    failures.set(path, { err: lastError, at: Date.now() });
    throw lastError;
  })().finally(() => inflight.delete(path));

  inflight.set(path, run);
  return run;
}

// For routes whose error body is still useful (like /gno/network on 503).
export async function apiRaw(path) {
  const res = await fetch(`${BASE_URL}${path}`);
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON */
  }
  return { ok: res.ok, status: res.status, data };
}