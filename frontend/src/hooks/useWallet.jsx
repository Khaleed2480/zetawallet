import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { networks } from "@/services/gno/networks";
import { publishState } from "@/services/wallet/siteBridge";
import * as ks from "@/services/wallet/keystore";

const WalletContext = createContext(null);

// DEV ONLY read-only preview of any public address.
//   Start:  http://localhost:5173/app?viewAs=g1...
//   Stop:   http://localhost:5173/app?viewAs=off
// import.meta.env.DEV is false in production builds, so this never runs on Vercel or in the extension.
function readViewAs() {
  if (!import.meta.env.DEV) return null;
  const q = new URLSearchParams(window.location.search).get("viewAs");
  if (q === "off") sessionStorage.removeItem("zeta-viewAs");
  else if (q) sessionStorage.setItem("zeta-viewAs", q.toLowerCase());
  return sessionStorage.getItem("zeta-viewAs");
}

const NETWORK_KEY = "zetora-network";

function savedNetwork() {
  const id = localStorage.getItem(NETWORK_KEY);
  return networks.find((n) => n.id === id) ?? networks[0];
}

// status: loading | none (no wallet) | locked | connected (unlocked)
export function WalletProvider({ children }) {
  const [network, setNetworkState] = useState(savedNetwork);
  const [status, setStatus] = useState("loading");
  const [address, setAddress] = useState(null);
  const [viewAs] = useState(readViewAs);

  useEffect(() => {
    (async () => {
      await ks.resume();
      setAddress(ks.getStoredAddress());
      setStatus(ks.hasWallet() ? (ks.isUnlocked() ? "connected" : "locked") : "none");
    })();
  }, []);

  // Keeps the wallet open while it is used, then locks it after 15 idle minutes.
  useEffect(() => {
    if (status !== "connected" || viewAs) return;
    let last = Date.now();
    let saved = last;
    const touch = () => {
      last = Date.now();
      if (last - saved > 30_000) {
        saved = last;
        ks.keepAlive();
      }
    };
    const timer = setInterval(() => {
      if (Date.now() - last > ks.IDLE_MS) {
        ks.lock();
        setStatus("locked");
      }
    }, 15_000);
    const stopLocked = ks.onLocked(() => {
      ks.lock();
      setStatus(ks.hasWallet() ? "locked" : "none");
    });
    window.addEventListener("pointerdown", touch);
    window.addEventListener("keydown", touch);
    return () => {
      clearInterval(timer);
      stopLocked();
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("keydown", touch);
    };
  }, [status, viewAs]);

  // Tells the extension which account and network connected sites should see.
  useEffect(() => {
    if (status === "loading" || viewAs) return;
    ks.getPublicKey().then((publicKey) => publishState({ address, publicKey, network, known: networks.map((n) => n.id) }));
  }, [status, address, network, viewAs]);

  // Follows a network change made in another wallet window.
  useEffect(() => {
    const follow = (event) => event.key === NETWORK_KEY && setNetworkState(savedNetwork());
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, []);

  const setNetwork = useCallback((next) => {
    localStorage.setItem(NETWORK_KEY, next.id);
    setNetworkState(next);
  }, []);

  // Used by both Create and Import. Saves the encrypted wallet and unlocks it.
  const saveWallet = useCallback(async (mnemonic, password, options) => {
    const a = await ks.saveWallet(mnemonic, password, options);
    setAddress(a);
    setStatus("connected");
  }, []);

  const unlock = useCallback(async (password) => {
    const a = await ks.unlock(password);
    setAddress(a);
    setStatus("connected");
  }, []);

  const lock = useCallback(() => {
    ks.lock();
    setStatus(ks.hasWallet() ? "locked" : "none");
  }, []);

  const removeWallet = useCallback(() => {
    ks.deleteWallet();
    setAddress(null);
    setStatus("none");
  }, []);

  const value = useMemo(
    () => ({
      account: viewAs
        ? { address: viewAs, name: "Preview (read-only)" }
        : address
        ? { address, name: "Zetora Wallet" }
        : null,
      address: viewAs ?? address,
      readOnly: !!viewAs,
      networks,
      network,
      setNetwork,
      status: viewAs && status !== "loading" ? "connected" : status,
      saveWallet,
      unlock,
      lock,
      removeWallet,
      disconnect: lock, // Settings "Disconnect" locks the wallet
    }),
    [viewAs, address, network, setNetwork, status, saveWallet, unlock, lock, removeWallet]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}