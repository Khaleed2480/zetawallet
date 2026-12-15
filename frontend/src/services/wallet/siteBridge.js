// Shares state between the wallet pages and the extension background. Does nothing on the web.
const local = globalThis.chrome?.storage?.local ?? null;
const session = globalThis.chrome?.storage?.session ?? null;

export const STATE_KEY = "zetora-state";
export const SITES_KEY = "zetora-sites";
export const REQUEST_PREFIX = "zetora-request-";

export async function publishState({ address, publicKey, network, known }) {
  if (!local) return;
  const before = (await local.get(STATE_KEY))[STATE_KEY];
  const sameAccount = before?.address === address;
  const { id: chainId, name, rpc, indexer } = network;
  await local.set({
    [STATE_KEY]: { address, chainId, name, rpc, indexer, known, publicKey: publicKey ?? (sameAccount ? before.publicKey : null) },
  });
}

// Saves the new network before the site is told, so its next question gets the right answer.
export async function publishNetwork({ id: chainId, name, rpc, indexer }) {
  if (!local) return;
  const state = (await local.get(STATE_KEY))[STATE_KEY];
  if (state) await local.set({ [STATE_KEY]: { ...state, chainId, name, rpc, indexer } });
}

export async function getRequest(id) {
  if (!session) return null;
  const key = REQUEST_PREFIX + id;
  return (await session.get(key))[key] ?? null;
}

export const resolveRequest = (id, outcome) =>
  globalThis.chrome.runtime.sendMessage({ kind: "zetora-resolve", id, outcome });

// Marks that signing started, so closing the window is not reported as a rejection.
export const markSending = (id) => globalThis.chrome.runtime.sendMessage({ kind: "zetora-sending", id });

export async function getSites() {
  if (!local) return [];
  const sites = (await local.get(SITES_KEY))[SITES_KEY] ?? {};
  return Object.entries(sites).map(([origin, site]) => ({ origin, ...site }));
}

export async function disconnectSite(origin) {
  const sites = (await local.get(SITES_KEY))[SITES_KEY] ?? {};
  delete sites[origin];
  await local.set({ [SITES_KEY]: sites });
}
