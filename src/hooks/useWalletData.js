import { useAsync } from "./useAsync";
import { useWallet } from "./useWallet";
import { getTokens } from "@/services/chain/balances";
import { getTransactions } from "@/services/chain/transactions";
import { getPortfolioSeries } from "@/services/chain/portfolio";
import { getAlerts } from "@/services/chain/security";

export const useTokens = () => {
  const { address } = useWallet();
  return useAsync(() => getTokens(address), [address], !!address);
};

export const useTransactions = () => {
  const { address } = useWallet();
  return useAsync(() => getTransactions(address), [address], !!address);
};

export const usePortfolio = () => {
  const { address } = useWallet();
  return useAsync(() => getPortfolioSeries(address), [address], !!address);
};

export const useAlerts = () => {
  const { address } = useWallet();
  return useAsync(() => getAlerts(address), [address], !!address);
};