import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { useWallet } from "./useWallet";
import { clearError, onWalletChanged, read, refresh, subscribe } from "@/lib/liveStore";
import { clearTokenCache } from "@/services/gno/tokens";
import { getTokens } from "@/services/chain/balances";
import { getTransactions } from "@/services/chain/transactions";
import { getPortfolioSeries } from "@/services/chain/portfolio";
import { alertsFrom } from "@/services/chain/security";

// Live data for the current address. It refreshes on its own while the wallet is visible.
// noWallet is true once we know there is no address.
function useLiveData(name, load, every) {
  const { address, status, network } = useWallet();
  const key = `${name} ${network.id} ${address}`;
  const state = useSyncExternalStore(
    useCallback((listener) => subscribe(key, listener), [key]),
    () => read(key)
  );

  useEffect(() => {
    if (!address) return;
    const update = (maxAge) => refresh(key, () => load(network, address), maxAge);
    const updateIfVisible = () => document.visibilityState === "visible" && update(every / 2);
    update(5_000);
    const timer = setInterval(updateIfVisible, every);
    const stop = onWalletChanged(() => update(0));
    document.addEventListener("visibilitychange", updateIfVisible);
    return () => {
      clearInterval(timer);
      stop();
      document.removeEventListener("visibilitychange", updateIfVisible);
    };
  }, [key, load, network, address, every]);

  const reload = useCallback(() => {
    clearTokenCache();
    clearError(key);
    refresh(key, () => load(network, address));
  }, [key, load, network, address]);

  const checkingWallet = !address && status === "loading";
  return {
    ...state,
    loading: checkingWallet || (!!address && !state.data && !state.error),
    noWallet: !address && !checkingWallet,
    reload,
  };
}

export const useTokens = () => useLiveData("tokens", getTokens, 20_000);
export const useTransactions = () => useLiveData("transactions", getTransactions, 20_000);
export const usePortfolio = () => useLiveData("portfolio", getPortfolioSeries, 120_000);

export function useAlerts() {
  const history = useTransactions();
  const data = useMemo(() => history.data && alertsFrom(history.data), [history.data]);
  return { ...history, data };
}
