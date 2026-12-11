import { useAsync } from "./useAsync";
import { useWallet } from "./useWallet";
import { getApprovals } from "@/services/chain/approvals";

export const useApprovals = () => {
  const { address } = useWallet();
  return useAsync(() => getApprovals(address), [address], !!address);
};