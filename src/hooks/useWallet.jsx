import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  restore, connect as providerConnect, disconnect as providerDisconnect,
  getNetworks, onAccountsChanged,
} from "@/services/wallet/walletProvider";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [networks, setNetworks] = useState([]);
  const [network, setNetwork] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | disconnected | connected
  const [error, setError] = useState(null); // NO_PROVIDER | REJECTED | null

  useEffect(() => {
    (async () => {
      const nets = await getNetworks();
      setNetworks(nets);
      setNetwork(nets[0]);
      const acc = await restore().catch(() => null);
      setAccount(acc);
      setStatus(acc ? "connected" : "disconnected");
    })();
  }, []);

  useEffect(
    () =>
      onAccountsChanged((accounts) => {
        if (accounts.length) {
          setAccount({ address: accounts[0], name: "Connected wallet" });
          setStatus("connected");
        } else {
          setAccount(null);
          setStatus("disconnected");
        }
      }),
    []
  );

  const connect = useCallback(async () => {
    setError(null);
    try {
      const acc = await providerConnect();
      setAccount(acc);
      setStatus("connected");
    } catch (e) {
      setError(e.message === "NO_PROVIDER" ? "NO_PROVIDER" : "REJECTED");
    }
  }, []);

  const value = useMemo(
    () => ({
      account,
      address: account?.address ?? null,
      networks,
      network,
      setNetwork,
      status,
      error,
      connect,
      disconnect: async () => {
        await providerDisconnect();
        setAccount(null);
        setStatus("disconnected");
      },
    }),
    [account, networks, network, status, error, connect]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}
