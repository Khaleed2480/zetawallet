import { useAsync } from "./useAsync";
import { useWallet } from "./useWallet";
import { getNotifications } from "@/services/chain/notifications";

export const useNotifications = () => {
  const { address } = useWallet();
  return useAsync(() => getNotifications(address), [address], !!address);
};