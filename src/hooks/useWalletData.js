import { useAsync } from "./useAsync";
import { useWallet } from "./useWallet";
import { getTokens } from "@/services/chain/balances";
import { getTransactions } from "@/services/chain/transactions";
import { getPortfolioSeries } from "@/services/chain/portfolio";
import { getAlerts } from "@/services/chain/security";

// Loads data for the current address. noWallet is true once we know there is no address.
function useAddressData(load) {
  const { address, status, network } = useWallet();
  const result = useAsync(() => load(network, address), [address, network], !!address);
  const checkingWallet = !address && status === "loading";
  return {
    ...result,
    loading: result.loading || checkingWallet,
    noWallet: !address && !checkingWallet,
  };
}

export const useTokens = () => useAddressData(getTokens);
export const useTransactions = () => useAddressData(getTransactions);
export const usePortfolio = () => useAddressData(getPortfolioSeries);
export const useAlerts = () => useAddressData(getAlerts);
