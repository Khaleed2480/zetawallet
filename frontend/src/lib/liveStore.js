// Keeps the latest copy of wallet data, shared by every screen that shows it.
const entries = new Map();
const EMPTY = { data: null, error: null };

function entryOf(key) {
  if (!entries.has(key)) entries.set(key, { state: EMPTY, listeners: new Set(), running: null, loadedAt: 0 });
  return entries.get(key);
}

export const read = (key) => entries.get(key)?.state ?? EMPTY;

export function subscribe(key, listener) {
  const { listeners } = entryOf(key);
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Loads in the background. A failed refresh keeps the last good data on screen.
export function refresh(key, load, maxAge = 0) {
  const entry = entryOf(key);
  if (entry.running) return entry.running;
  if (entry.state.data && Date.now() - entry.loadedAt < maxAge) return Promise.resolve();
  const set = (state) => {
    entry.state = state;
    entry.listeners.forEach((listener) => listener());
  };
  entry.running = load()
    .then(
      (data) => {
        entry.loadedAt = Date.now();
        set({ data, error: null });
      },
      (error) => {
        if (!entry.state.data) set({ data: null, error });
      }
    )
    .finally(() => {
      entry.running = null;
    });
  return entry.running;
}

export function clearError(key) {
  const entry = entryOf(key);
  if (!entry.state.error) return;
  entry.state = EMPTY;
  entry.listeners.forEach((listener) => listener());
}

const CHANGED = "zetora-wallet-changed";

// Called after a transaction. The history service needs a few seconds to catch up.
export function walletChanged() {
  for (const delay of [0, 5_000, 12_000]) setTimeout(() => window.dispatchEvent(new Event(CHANGED)), delay);
}

export function onWalletChanged(listener) {
  window.addEventListener(CHANGED, listener);
  return () => window.removeEventListener(CHANGED, listener);
}
