import { useAsync } from "./useAsync";
import { useWallet } from "./useWallet";
import { getApprovals } from "@/services/chain/approvals";

export const useApprovals = () => {
  const { address, network } = useWallet();
  return useAsync(() => (address ? getApprovals(network, address) : Promise.resolve([])), [address, network], true);
};