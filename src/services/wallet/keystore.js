import { GnoWallet } from "@gnolang/gno-js-client";
import { generateMnemonic as bip39Generate } from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english.js";
// TESTNET ONLY. Encrypted recovery phrase storage.
// Only the ENCRYPTED phrase is stored. The phrase and password are never logged,
// sent to the backend or sent to the AI.

const STORAGE_KEY = "zeta-keystore";
const ITERATIONS = 600_000;

// Storage adapter: swap this for chrome.storage.local in the extension step.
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
    false,
    ["encrypt", "decrypt"]
  );
}

// In-memory only. Cleared on lock or when the page closes.
let session = null;

export const hasWallet = () => !!store.get();
export const isUnlocked = () => !!session;
export const getAddress = () => session?.address ?? null;
export const getWallet = () => session?.wallet ?? null;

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
export async function saveWallet(mnemonic, password) {
  if (!password || password.length < 8) throw new Error("WEAK_PASSWORD");
  const { wallet, address } = await walletFromMnemonic(mnemonic);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(mnemonic.trim()));

  store.set(JSON.stringify({ v: 1, salt: toB64(salt), iv: toB64(iv), data: toB64(cipher), address }));
  session = { wallet, address };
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
    return session.address;
  } catch {
    throw new Error("WRONG_PASSWORD");
  }
}

export function lock() {
  session = null;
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