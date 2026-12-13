import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getNetworks } from "@/services/wallet/walletProvider";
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

// status: loading | none (no wallet) | locked | connected (unlocked)
export function WalletProvider({ children }) {
  const [networks, setNetworks] = useState([]);
  const [network, setNetwork] = useState(null);
  const [status, setStatus] = useState("loading");
  const [address, setAddress] = useState(null);
  const [viewAs] = useState(readViewAs);

  useEffect(() => {
    (async () => {
      const nets = await getNetworks();
      setNetworks(nets);
      setNetwork(nets.find((n) => n.tag === "GNO") ?? nets[0]);
      setAddress(ks.getStoredAddress());
      setStatus(ks.hasWallet() ? (ks.isUnlocked() ? "connected" : "locked") : "none");
    })();
  }, []);

  // Used by both Create and Import. Saves the encrypted wallet and unlocks it.
  const saveWallet = useCallback(async (mnemonic, password) => {
    const a = await ks.saveWallet(mnemonic, password);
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
    [viewAs, address, networks, network, status, saveWallet, unlock, lock, removeWallet]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}