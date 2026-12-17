import { GnoWallet } from "@gnolang/gno-js-client";
import { generateMnemonic as bip39Generate } from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english.js";
// Encrypted recovery phrase storage.
// Only the ENCRYPTED phrase is stored. The phrase and password are never logged,
// sent to the backend or sent to the AI.

const STORAGE_KEY = "zeta-keystore";
const ITERATIONS = 600_000;

const store = {
  get: () => localStorage.getItem(STORAGE_KEY),
  set: (v) => localStorage.setItem(STORAGE_KEY, v),
  clear: () => localStorage.removeItem(STORAGE_KEY),
};

const enc = new TextEncoder();
const dec = new TextDecoder();

const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveKey(password, salt) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    !!shared, // exportable only in the extension, to share the session between its windows
    ["encrypt", "decrypt"]
  );
}

// In-memory only. Cleared on lock or when the page closes.
let session = null;

// Extension pages share the key through chrome.storage.session: memory only, hidden from websites.
const shared = globalThis.chrome?.storage?.session ?? null;
const SESSION_KEY = "zetora-session";
export const IDLE_MS = 15 * 60_000;

async function shareSession(key) {
  if (!shared) return;
  const raw = await crypto.subtle.exportKey("raw", key);
  await shared.set({ [SESSION_KEY]: { key: toB64(raw), expires: Date.now() + IDLE_MS } });
}

// Pushes the auto lock back while the wallet is in use.
export async function keepAlive() {
  if (!shared || !session) return;
  const saved = (await shared.get(SESSION_KEY))[SESSION_KEY];
  if (saved) await shared.set({ [SESSION_KEY]: { ...saved, expires: Date.now() + IDLE_MS } });
}

// Reopens a wallet that another extension window already unlocked.
export async function resume() {
  if (session || !shared) return session?.address ?? null;
  const saved = (await shared.get(SESSION_KEY))[SESSION_KEY];
  const raw = store.get();
  if (!saved || !raw) return null;
  if (saved.expires < Date.now()) {
    await shared.remove(SESSION_KEY);
    return null;
  }
  try {
    const { iv, data } = JSON.parse(raw);
    const key = await crypto.subtle.importKey("raw", fromB64(saved.key), "AES-GCM", false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(iv) }, key, fromB64(data));
    session = await walletFromMnemonic(dec.decode(plain));
    return session.address;
  } catch {
    return null;
  }
}

// Calls back when another window locks the wallet.
export function onLocked(callback) {
  const changed = (changes, area) => {
    if (area === "session" && changes[SESSION_KEY] && !changes[SESSION_KEY].newValue) callback();
  };
  globalThis.chrome?.storage?.onChanged?.addListener(changed);
  return () => globalThis.chrome?.storage?.onChanged?.removeListener(changed);
}

export const hasWallet = () => !!store.get();
export const isUnlocked = () => !!session;
export const getAddress = () => session?.address ?? null;
export const getWallet = () => session?.wallet ?? null;

// The public key is safe to share. Connected sites may ask for it.
export async function getPublicKey() {
  return session ? toB64(await session.wallet.getSigner().getPublicKey()) : null;
}

// Step 1 of creating: make a new phrase. NOT saved yet. The user must confirm they wrote it down.
export function generateMnemonic() {
  return bip39Generate(wordlist, 256); // 256 bits = 24 words
}

// Checks a phrase and returns its address. Throws if the phrase is invalid.
async function walletFromMnemonic(mnemonic) {
  const wallet = await GnoWallet.fromMnemonic(mnemonic.trim().toLowerCase().replace(/\s+/g, " "));
  const address = await wallet.getAddress();
  return { wallet, address };
}

// Step 2 of creating (or importing): encrypt with the password, store, and unlock.
// An existing wallet is never replaced unless the caller says the user agreed to it.
export async function saveWallet(mnemonic, password, { replace = false } = {}) {
  if (store.get() && !replace) throw new Error("WALLET_EXISTS");
  if (!password || password.length < 8) throw new Error("WEAK_PASSWORD");
  const { wallet, address } = await walletFromMnemonic(mnemonic);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(mnemonic.trim()));

  store.set(JSON.stringify({ v: 1, salt: toB64(salt), iv: toB64(iv), data: toB64(cipher), address }));
  session = { wallet, address };
  await shareSession(key);
  return address;
}

export async function unlock(password) {
  const raw = store.get();
  if (!raw) throw new Error("NO_WALLET");
  const { salt, iv, data } = JSON.parse(raw);
  try {
    const key = await deriveKey(password, fromB64(salt));
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(iv) }, key, fromB64(data));
    session = await walletFromMnemonic(dec.decode(plain));
    await shareSession(key);
    return session.address;
  } catch {
    throw new Error("WRONG_PASSWORD");
  }
}

// Reads the saved phrase after checking the password. Callers show it and never keep it.
export async function readPhrase(password) {
  const raw = store.get();
  if (!raw) throw new Error("NO_WALLET");
  const { salt, iv, data } = JSON.parse(raw);
  try {
    const key = await deriveKey(password, fromB64(salt));
    return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(iv) }, key, fromB64(data)));
  } catch {
    throw new Error("WRONG_PASSWORD");
  }
}

export async function changePassword(current, next) {
  return saveWallet(await readPhrase(current), next, { replace: true });
}

export function lock() {
  session = null;
  shared?.remove(SESSION_KEY);
}

// The address is public, so it can be read while locked.
export function getStoredAddress() {
  try {
    return JSON.parse(store.get() ?? "null")?.address ?? null;
  } catch {
    return null;
  }
}

// Removes the wallet from this device. The user can only restore it with the recovery phrase.
export function deleteWallet() {
  session = null;
  shared?.remove(SESSION_KEY);
  store.clear();
}

export const validateMnemonic = async (m) => {
  try {
    await walletFromMnemonic(m);
    return true;
  } catch {
    return false;
  }
};